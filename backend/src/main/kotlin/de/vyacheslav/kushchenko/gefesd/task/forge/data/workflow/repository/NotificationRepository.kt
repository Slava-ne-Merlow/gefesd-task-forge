package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.NotificationEntity
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface NotificationRepository : JpaRepository<NotificationEntity, UUID> {
    fun findAllByUserIdOrderByCreatedAtDesc(userId: UUID): List<NotificationEntity>

    fun findAllByUserIdAndReadFalseOrderByCreatedAtDesc(userId: UUID): List<NotificationEntity>
}
