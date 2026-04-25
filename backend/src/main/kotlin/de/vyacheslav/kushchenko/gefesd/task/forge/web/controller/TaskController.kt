package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.TasksApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.AddCommentRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CommentDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreateTaskRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdateTaskRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.service.TaskService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.getRequestUser
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.Authorized
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.ManagerOrAdmin
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import java.util.UUID

@Component
class TaskController(
    private val taskService: TaskService,
) : TasksApi {
    @Authorized
    override fun addTaskComment(taskId: UUID, addCommentRequest: AddCommentRequest): ResponseEntity<CommentDto> =
        taskService.addComment(taskId, addCommentRequest, getRequestUser()).ok()

    @ManagerOrAdmin
    override fun createTask(stageId: UUID, createTaskRequest: CreateTaskRequest): ResponseEntity<TaskDto> =
        taskService.createTask(stageId, createTaskRequest, getRequestUser()).ok()

    @ManagerOrAdmin
    override fun deleteTask(taskId: UUID): ResponseEntity<Unit> {
        taskService.deleteTask(taskId, getRequestUser())
        return ResponseEntity.noContent().build()
    }

    @Authorized
    override fun getMyTasks(status: TaskStatus?): ResponseEntity<List<TaskDto>> =
        taskService.getMyTasks(getRequestUser(), status).ok()

    @Authorized
    override fun getTask(taskId: UUID): ResponseEntity<TaskDto> =
        taskService.getTask(taskId, getRequestUser()).ok()

    @Authorized
    override fun getTaskComments(taskId: UUID): ResponseEntity<List<CommentDto>> =
        taskService.getComments(taskId, getRequestUser()).ok()

    @Authorized
    override fun getTasks(
        planId: UUID?,
        stageId: UUID?,
        assigneeId: UUID?,
        status: TaskStatus?,
    ): ResponseEntity<List<TaskDto>> =
        taskService.getTasks(getRequestUser(), planId, stageId, assigneeId, status).ok()

    @Authorized
    override fun updateTask(taskId: UUID, updateTaskRequest: UpdateTaskRequest): ResponseEntity<TaskDto> =
        taskService.updateTask(taskId, updateTaskRequest, getRequestUser()).ok()
}
