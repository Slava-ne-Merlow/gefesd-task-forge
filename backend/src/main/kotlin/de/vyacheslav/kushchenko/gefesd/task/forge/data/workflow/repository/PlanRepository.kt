package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.PlanEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.PlanStatus
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface PlanRepository : JpaRepository<PlanEntity, UUID> {
    fun findAllByOrderByUpdatedAtDesc(): List<PlanEntity>

    fun findAllByStatusOrderByUpdatedAtDesc(status: PlanStatus): List<PlanEntity>

    fun findAllByIdInOrderByUpdatedAtDesc(ids: Collection<UUID>): List<PlanEntity>
}
