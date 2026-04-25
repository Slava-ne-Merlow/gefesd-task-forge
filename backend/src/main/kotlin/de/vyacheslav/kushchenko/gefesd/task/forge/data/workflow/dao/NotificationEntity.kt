package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.NotificationType
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "notifications")
data class NotificationEntity(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    val userId: UUID,

    @Column(nullable = false)
    val title: String,

    @Column(nullable = false, columnDefinition = "text")
    val message: String,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val type: NotificationType,

    @Column(name = "is_read", nullable = false)
    val read: Boolean = false,

    @Column(nullable = false)
    val createdAt: Instant = Instant.now(),
)
