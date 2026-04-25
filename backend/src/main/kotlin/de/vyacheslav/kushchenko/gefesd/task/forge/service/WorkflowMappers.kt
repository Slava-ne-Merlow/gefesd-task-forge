package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CommentDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.NotificationDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanDetailsDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.StageDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskTemplateDto
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.CommentEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.NotificationEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.PlanEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.StageEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskTemplateEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.util.toOffsetDateTime
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.NotificationType as ApiNotificationType
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanStatus as ApiPlanStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.StageStatus as ApiStageStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskPriority as ApiTaskPriority
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TaskStatus as ApiTaskStatus

fun PlanEntity.toDto(createdByName: String) = PlanDto(
    id = id,
    title = title,
    description = description,
    status = ApiPlanStatus.valueOf(status.name),
    progress = progress,
    startDate = startDate,
    deadline = deadline,
    createdById = createdById,
    createdByName = createdByName,
    createdAt = createdAt.toOffsetDateTime(),
    updatedAt = updatedAt.toOffsetDateTime(),
)

fun PlanEntity.toDetailsDto(createdByName: String, stages: List<StageDto>) = PlanDetailsDto(
    id = id,
    title = title,
    description = description,
    status = ApiPlanStatus.valueOf(status.name),
    progress = progress,
    startDate = startDate,
    deadline = deadline,
    createdById = createdById,
    createdByName = createdByName,
    createdAt = createdAt.toOffsetDateTime(),
    updatedAt = updatedAt.toOffsetDateTime(),
    stages = stages,
)

fun StageEntity.toDto() = StageDto(
    id = id,
    planId = planId,
    title = title,
    order = orderIndex,
    status = ApiStageStatus.valueOf(status.name),
    progress = progress,
    deadline = deadline,
    createdAt = createdAt.toOffsetDateTime(),
    updatedAt = updatedAt.toOffsetDateTime(),
)

fun TaskEntity.toDto(assigneeName: String?) = TaskDto(
    id = id,
    planId = planId,
    stageId = stageId,
    title = title,
    description = description,
    assigneeId = assigneeId,
    assigneeName = assigneeName,
    status = ApiTaskStatus.valueOf(status.name),
    priority = ApiTaskPriority.valueOf(priority.name),
    estimatedHours = estimatedHours,
    spentHours = spentHours,
    deadline = deadline,
    attachments = attachments,
    createdAt = createdAt.toOffsetDateTime(),
    updatedAt = updatedAt.toOffsetDateTime(),
)

fun CommentEntity.toDto(authorName: String) = CommentDto(
    id = id,
    taskId = taskId,
    authorId = authorId,
    authorName = authorName,
    text = text,
    createdAt = createdAt.toOffsetDateTime(),
)

fun NotificationEntity.toDto() = NotificationDto(
    id = id,
    userId = userId,
    title = title,
    message = message,
    type = ApiNotificationType.valueOf(type.name),
    read = read,
    createdAt = createdAt.toOffsetDateTime(),
)

fun TaskTemplateEntity.toDto() = TaskTemplateDto(
    id = id,
    title = title,
    description = description,
    defaultEstimatedHours = defaultEstimatedHours,
    defaultPriority = ApiTaskPriority.valueOf(defaultPriority.name),
    checklist = checklist,
    createdAt = createdAt.toOffsetDateTime(),
    updatedAt = updatedAt.toOffsetDateTime(),
)
