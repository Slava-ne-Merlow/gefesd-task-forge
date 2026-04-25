package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreateTaskTemplateRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskTemplateDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdateTaskTemplateRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.User
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskTemplateEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskPriority
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.TaskTemplateRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.BadRequestException
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.NotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.math.BigDecimal
import java.time.Instant
import java.util.UUID

@Service
class TaskTemplateService(
    private val taskTemplateRepository: TaskTemplateRepository,
    private val accessService: WorkflowAccessService,
) {
    fun getTemplates(): List<TaskTemplateDto> = taskTemplateRepository.findAllByOrderByTitleAsc().map { it.toDto() }

    @Transactional
    fun createTemplate(request: CreateTaskTemplateRequest, user: User): TaskTemplateDto {
        accessService.ensureCanManage(user)
        validateHours(request.defaultEstimatedHours ?: BigDecimal.ZERO)
        val now = Instant.now()
        return taskTemplateRepository.save(
            TaskTemplateEntity(
                title = request.title,
                description = request.description,
                defaultEstimatedHours = request.defaultEstimatedHours ?: BigDecimal.ZERO,
                defaultPriority = request.defaultPriority?.let { TaskPriority.valueOf(it.name) } ?: TaskPriority.MEDIUM,
                checklist = request.checklist ?: emptyList(),
                createdAt = now,
                updatedAt = now,
            )
        ).toDto()
    }

    @Transactional
    fun updateTemplate(templateId: UUID, request: UpdateTaskTemplateRequest, user: User): TaskTemplateDto {
        accessService.ensureCanManage(user)
        val template = taskTemplateRepository.findById(templateId)
            .orElseThrow { NotFoundException("Task template not found") }
        val defaultEstimatedHours = request.defaultEstimatedHours ?: template.defaultEstimatedHours
        validateHours(defaultEstimatedHours)

        return taskTemplateRepository.save(
            template.copy(
                title = request.title ?: template.title,
                description = request.description ?: template.description,
                defaultEstimatedHours = defaultEstimatedHours,
                defaultPriority = request.defaultPriority?.let { TaskPriority.valueOf(it.name) } ?: template.defaultPriority,
                checklist = request.checklist ?: template.checklist,
                updatedAt = Instant.now(),
            )
        ).toDto()
    }

    @Transactional
    fun deleteTemplate(templateId: UUID, user: User) {
        accessService.ensureCanManage(user)
        if (!taskTemplateRepository.existsById(templateId)) {
            throw NotFoundException("Task template not found")
        }
        taskTemplateRepository.deleteById(templateId)
    }

    private fun validateHours(hours: BigDecimal) {
        if (hours < BigDecimal.ZERO) {
            throw BadRequestException("Hours cannot be negative")
        }
    }
}
