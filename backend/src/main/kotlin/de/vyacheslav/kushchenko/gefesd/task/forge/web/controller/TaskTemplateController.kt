package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.TaskTemplatesApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreateTaskTemplateRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskTemplateDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdateTaskTemplateRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.service.TaskTemplateService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.getRequestUser
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.Authorized
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.ManagerOrAdmin
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import java.util.UUID

@Component
class TaskTemplateController(
    private val taskTemplateService: TaskTemplateService,
) : TaskTemplatesApi {
    @ManagerOrAdmin
    override fun createTaskTemplate(createTaskTemplateRequest: CreateTaskTemplateRequest): ResponseEntity<TaskTemplateDto> =
        taskTemplateService.createTemplate(createTaskTemplateRequest, getRequestUser()).ok()

    @ManagerOrAdmin
    override fun deleteTaskTemplate(templateId: UUID): ResponseEntity<Unit> {
        taskTemplateService.deleteTemplate(templateId, getRequestUser())
        return ResponseEntity.noContent().build()
    }

    @Authorized
    override fun getTaskTemplates(): ResponseEntity<List<TaskTemplateDto>> =
        taskTemplateService.getTemplates().ok()

    @ManagerOrAdmin
    override fun updateTaskTemplate(
        templateId: UUID,
        updateTaskTemplateRequest: UpdateTaskTemplateRequest,
    ): ResponseEntity<TaskTemplateDto> =
        taskTemplateService.updateTemplate(templateId, updateTaskTemplateRequest, getRequestUser()).ok()
}
