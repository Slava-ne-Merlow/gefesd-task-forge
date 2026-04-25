package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.AddCommentRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CommentDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreateTaskRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdateTaskRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.User
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.CommentEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.NotificationType
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskPriority
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.CommentRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.TaskRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.BadRequestException
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.ForbiddenException
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.NotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.math.BigDecimal
import java.time.Instant
import java.util.UUID
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskStatus as ApiTaskStatus

@Service
class TaskService(
    private val taskRepository: TaskRepository,
    private val commentRepository: CommentRepository,
    private val stageService: StageService,
    private val planService: PlanService,
    private val userService: UserService,
    private val notificationService: NotificationService,
    private val accessService: WorkflowAccessService,
) {
    fun getEntity(taskId: UUID): TaskEntity =
        taskRepository.findById(taskId).orElseThrow { NotFoundException("Task not found") }

    fun getTasks(
        user: User,
        planId: UUID?,
        stageId: UUID?,
        assigneeId: UUID?,
        status: ApiTaskStatus?,
    ): List<TaskDto> {
        val requestedStatus = status?.let { TaskStatus.valueOf(it.name) }
        val tasks = if (accessService.canManage(user)) {
            taskRepository.findAllByOrderByUpdatedAtDesc()
        } else {
            val userId = user.id ?: return emptyList()
            taskRepository.findAllByAssigneeIdOrderByDeadlineAsc(userId)
        }.filter { task ->
            (planId == null || task.planId == planId) &&
                (stageId == null || task.stageId == stageId) &&
                (assigneeId == null || task.assigneeId == assigneeId) &&
                (requestedStatus == null || task.status == requestedStatus)
        }

        return toTaskDtos(tasks)
    }

    fun getMyTasks(user: User, status: ApiTaskStatus?): List<TaskDto> =
        getTasks(user, null, null, user.id, status)

    fun getTask(taskId: UUID, user: User): TaskDto {
        val task = getEntity(taskId)
        val plan = planService.getEntity(task.planId)
        accessService.ensureCanViewTask(user, task, plan)
        val assigneeName = task.assigneeId?.let { userService.getDisplayNames(setOf(it))[it] }
        return task.toDto(assigneeName)
    }

    @Transactional
    fun createTask(stageId: UUID, request: CreateTaskRequest, user: User): TaskDto {
        accessService.ensureCanManage(user)
        val stage = stageService.getEntity(stageId)
        val plan = planService.getEntity(stage.planId)
        val assigneeName = request.assigneeId?.let { userService.getById(it).name }
        validateHours(request.estimatedHours ?: BigDecimal.ZERO, request.spentHours ?: BigDecimal.ZERO)

        val now = Instant.now()
        val task = taskRepository.save(
            TaskEntity(
                planId = plan.id,
                stageId = stage.id,
                title = request.title,
                description = request.description,
                assigneeId = request.assigneeId,
                status = request.status?.let { TaskStatus.valueOf(it.name) } ?: TaskStatus.TODO,
                priority = request.priority?.let { TaskPriority.valueOf(it.name) } ?: TaskPriority.MEDIUM,
                estimatedHours = request.estimatedHours ?: BigDecimal.ZERO,
                spentHours = request.spentHours ?: BigDecimal.ZERO,
                deadline = request.deadline,
                attachments = request.attachments ?: emptyList(),
                createdAt = now,
                updatedAt = now,
            )
        )

        notificationService.notifyUser(
            task.assigneeId,
            "Task assigned",
            "Task '${task.title}' was assigned in plan '${plan.title}'.",
            NotificationType.TASK_ASSIGNED,
        )
        stageService.handleTaskChanged(stage.id)
        return task.toDto(assigneeName)
    }

    @Transactional
    fun updateTask(taskId: UUID, request: UpdateTaskRequest, user: User): TaskDto {
        val task = getEntity(taskId)
        val plan = planService.getEntity(task.planId)
        accessService.ensureCanViewTask(user, task, plan)

        val canManage = accessService.canManage(user)
        if (!canManage) {
            ensureExecutorUpdateIsLimited(task, request, user)
        }

        val estimatedHours = request.estimatedHours ?: task.estimatedHours
        val spentHours = request.spentHours ?: task.spentHours
        validateHours(estimatedHours, spentHours)

        request.assigneeId?.let { userService.getById(it) }
        val updated = taskRepository.save(
            task.copy(
                title = if (canManage) request.title ?: task.title else task.title,
                description = if (canManage) request.description ?: task.description else task.description,
                assigneeId = if (canManage) request.assigneeId ?: task.assigneeId else task.assigneeId,
                status = request.status?.let { TaskStatus.valueOf(it.name) } ?: task.status,
                priority = if (canManage) request.priority?.let { TaskPriority.valueOf(it.name) } ?: task.priority else task.priority,
                estimatedHours = if (canManage) estimatedHours else task.estimatedHours,
                spentHours = spentHours,
                deadline = if (canManage) request.deadline ?: task.deadline else task.deadline,
                attachments = if (canManage) request.attachments ?: task.attachments else task.attachments,
                updatedAt = Instant.now(),
            )
        )

        if (canManage && updated.assigneeId != task.assigneeId) {
            notificationService.notifyUser(
                updated.assigneeId,
                "Task assigned",
                "Task '${updated.title}' was assigned in plan '${plan.title}'.",
                NotificationType.TASK_ASSIGNED,
            )
        }

        stageService.handleTaskChanged(updated.stageId)
        val assigneeName = updated.assigneeId?.let { userService.getDisplayNames(setOf(it))[it] }
        return updated.toDto(assigneeName)
    }

    @Transactional
    fun deleteTask(taskId: UUID, user: User) {
        accessService.ensureCanManage(user)
        val task = getEntity(taskId)
        taskRepository.deleteById(taskId)
        stageService.handleTaskChanged(task.stageId)
    }

    fun getComments(taskId: UUID, user: User): List<CommentDto> {
        val task = getEntity(taskId)
        val plan = planService.getEntity(task.planId)
        accessService.ensureCanViewTask(user, task, plan)

        val comments = commentRepository.findAllByTaskIdOrderByCreatedAtAsc(taskId)
        val names = userService.getDisplayNames(comments.map { it.authorId }.toSet())
        return comments.map { it.toDto(names[it.authorId].orEmpty()) }
    }

    @Transactional
    fun addComment(taskId: UUID, request: AddCommentRequest, user: User): CommentDto {
        val task = getEntity(taskId)
        val plan = planService.getEntity(task.planId)
        accessService.ensureCanViewTask(user, task, plan)

        val comment = commentRepository.save(
            CommentEntity(
                taskId = taskId,
                authorId = user.id!!,
                text = request.text,
            )
        )

        notificationService.notifyUsers(
            listOfNotNull(task.assigneeId, plan.createdById).filter { it != user.id }.toSet(),
            "New task comment",
            "New comment on task '${task.title}'.",
            NotificationType.COMMENT_ADDED,
        )

        return comment.toDto(user.name)
    }

    private fun toTaskDtos(tasks: List<TaskEntity>): List<TaskDto> {
        val assigneeNames = userService.getDisplayNames(tasks.mapNotNull { it.assigneeId }.toSet())
        return tasks.map { it.toDto(it.assigneeId?.let(assigneeNames::get)) }
    }

    private fun ensureExecutorUpdateIsLimited(task: TaskEntity, request: UpdateTaskRequest, user: User) {
        if (task.assigneeId != user.id) {
            throw ForbiddenException("Only assigned executor can update this task")
        }

        if (
            request.title != null ||
            request.description != null ||
            request.assigneeId != null ||
            request.priority != null ||
            request.estimatedHours != null ||
            request.deadline != null ||
            request.attachments != null
        ) {
            throw ForbiddenException("Executor can update only task status and spent hours")
        }
    }

    private fun validateHours(estimatedHours: BigDecimal, spentHours: BigDecimal) {
        if (estimatedHours < BigDecimal.ZERO || spentHours < BigDecimal.ZERO) {
            throw BadRequestException("Hours cannot be negative")
        }
    }
}
