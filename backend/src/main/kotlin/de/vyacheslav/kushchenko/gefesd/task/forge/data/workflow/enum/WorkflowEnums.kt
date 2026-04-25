package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum

enum class PlanStatus {
    PLANNED,
    ACTIVE,
    COMPLETED,
    ARCHIVED,
}

enum class StageStatus {
    PENDING,
    ACTIVE,
    COMPLETED,
}

enum class TaskStatus {
    TODO,
    IN_PROGRESS,
    DONE,
    BLOCKED,
}

enum class TaskPriority {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL,
}

enum class NotificationType {
    TASK_ASSIGNED,
    COMMENT_ADDED,
    STAGE_COMPLETED,
    STAGE_ACTIVATED,
    PLAN_COMPLETED,
}
