package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreateStageRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.StageDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdateStageRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.User
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.StageEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.NotificationType
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.StageStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.StageRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.TaskRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.BadRequestException
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.NotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID

@Service
class StageService(
    private val stageRepository: StageRepository,
    private val taskRepository: TaskRepository,
    private val planService: PlanService,
    private val notificationService: NotificationService,
    private val accessService: WorkflowAccessService,
) {
    fun getEntity(stageId: UUID): StageEntity =
        stageRepository.findById(stageId).orElseThrow { NotFoundException("Stage not found") }

    fun getStages(planId: UUID, user: User): List<StageDto> {
        val plan = planService.getEntity(planId)
        accessService.ensureCanViewPlan(user, plan)
        return stageRepository.findAllByPlanIdOrderByOrderIndexAsc(planId).map { it.toDto() }
    }

    @Transactional
    fun createStage(planId: UUID, request: CreateStageRequest, user: User): StageDto {
        accessService.ensureCanManage(user)
        planService.getEntity(planId)

        if (stageRepository.existsByPlanIdAndOrderIndex(planId, request.order)) {
            throw BadRequestException("Stage order already exists in this plan")
        }

        val existingStages = stageRepository.findAllByPlanIdOrderByOrderIndexAsc(planId)
        val now = Instant.now()
        val stage = stageRepository.save(
            StageEntity(
                planId = planId,
                title = request.title,
                orderIndex = request.order,
                status = if (existingStages.isEmpty()) StageStatus.ACTIVE else StageStatus.PENDING,
                deadline = request.deadline,
                createdAt = now,
                updatedAt = now,
            )
        )

        planService.recomputePlanProgress(planId)
        return stage.toDto()
    }

    @Transactional
    fun updateStage(stageId: UUID, request: UpdateStageRequest, user: User): StageDto {
        accessService.ensureCanManage(user)
        val stage = getEntity(stageId)

        if (request.order != null && request.order != stage.orderIndex &&
            stageRepository.existsByPlanIdAndOrderIndex(stage.planId, request.order)
        ) {
            throw BadRequestException("Stage order already exists in this plan")
        }

        val requestedStatus = request.status?.let { StageStatus.valueOf(it.name) }
        val updated = stageRepository.save(
            stage.copy(
                title = request.title ?: stage.title,
                orderIndex = request.order ?: stage.orderIndex,
                status = requestedStatus ?: stage.status,
                progress = if (requestedStatus == StageStatus.COMPLETED) 100 else stage.progress,
                deadline = request.deadline ?: stage.deadline,
                updatedAt = Instant.now(),
            )
        )

        planService.recomputePlanProgress(updated.planId)
        return updated.toDto()
    }

    @Transactional
    fun deleteStage(stageId: UUID, user: User) {
        accessService.ensureCanManage(user)
        val stage = getEntity(stageId)
        stageRepository.deleteById(stageId)
        planService.recomputePlanProgress(stage.planId)
    }

    @Transactional
    fun recomputeStageProgress(stageId: UUID): StageEntity {
        val stage = getEntity(stageId)
        val tasks = taskRepository.findAllByStageIdOrderByCreatedAtAsc(stageId)
        val progress = if (tasks.isEmpty()) {
            0
        } else {
            (tasks.count { it.status == TaskStatus.DONE } * 100) / tasks.size
        }

        return stageRepository.save(stage.copy(progress = progress, updatedAt = Instant.now()))
    }

    @Transactional
    fun handleTaskChanged(stageId: UUID) {
        val stage = recomputeStageProgress(stageId)
        val tasksCount = taskRepository.countByStageId(stageId)
        val hasOpenTasks = taskRepository.existsByStageIdAndStatusNot(stageId, TaskStatus.DONE)

        if (stage.status != StageStatus.ACTIVE || tasksCount == 0L || hasOpenTasks) {
            planService.recomputePlanProgress(stage.planId)
            return
        }

        val completedStage = stageRepository.save(
            stage.copy(status = StageStatus.COMPLETED, progress = 100, updatedAt = Instant.now())
        )
        val plan = planService.getEntity(completedStage.planId)
        val participants = getPlanParticipantIds(plan.id, plan.createdById)

        notificationService.notifyUsers(
            participants,
            "Stage completed",
            "Stage '${completedStage.title}' in plan '${plan.title}' has been completed.",
            NotificationType.STAGE_COMPLETED,
        )

        val nextStage = stageRepository.findAllByPlanIdOrderByOrderIndexAsc(plan.id)
            .firstOrNull { it.orderIndex > completedStage.orderIndex && it.status == StageStatus.PENDING }

        if (nextStage != null) {
            val activated = stageRepository.save(
                nextStage.copy(status = StageStatus.ACTIVE, updatedAt = Instant.now())
            )
            notificationService.notifyUsers(
                participants,
                "Stage activated",
                "Stage '${activated.title}' in plan '${plan.title}' is now active.",
                NotificationType.STAGE_ACTIVATED,
            )
        } else {
            notificationService.notifyUsers(
                participants,
                "Plan completed",
                "Plan '${plan.title}' has been completed.",
                NotificationType.PLAN_COMPLETED,
            )
        }

        planService.recomputePlanProgress(plan.id)
    }

    private fun getPlanParticipantIds(planId: UUID, createdById: UUID): Set<UUID> {
        val assigneeIds = taskRepository.findAllByPlanId(planId).mapNotNull { it.assigneeId }
        return (assigneeIds + createdById).toSet()
    }
}
