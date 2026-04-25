package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskStatus
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface TaskRepository : JpaRepository<TaskEntity, UUID> {
    fun findAllByOrderByUpdatedAtDesc(): List<TaskEntity>

    fun findAllByPlanId(planId: UUID): List<TaskEntity>

    fun findAllByPlanIdIn(planIds: Collection<UUID>): List<TaskEntity>

    fun findAllByStageIdOrderByCreatedAtAsc(stageId: UUID): List<TaskEntity>

    fun findAllByAssigneeIdOrderByDeadlineAsc(assigneeId: UUID): List<TaskEntity>

    fun findAllByAssigneeIdIn(assigneeIds: Collection<UUID>): List<TaskEntity>

    fun existsByStageIdAndStatusNot(stageId: UUID, status: TaskStatus): Boolean

    fun countByStageId(stageId: UUID): Long
}
