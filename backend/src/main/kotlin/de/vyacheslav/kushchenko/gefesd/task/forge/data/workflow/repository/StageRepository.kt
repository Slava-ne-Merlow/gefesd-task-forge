package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.StageEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.StageStatus
import org.springframework.data.jpa.repository.JpaRepository
import java.util.Optional
import java.util.UUID

interface StageRepository : JpaRepository<StageEntity, UUID> {
    fun findAllByPlanIdOrderByOrderIndexAsc(planId: UUID): List<StageEntity>

    fun findAllByPlanIdIn(planIds: Collection<UUID>): List<StageEntity>

    fun findFirstByPlanIdAndStatusOrderByOrderIndexAsc(planId: UUID, status: StageStatus): Optional<StageEntity>

    fun existsByPlanIdAndOrderIndex(planId: UUID, orderIndex: Int): Boolean
}
