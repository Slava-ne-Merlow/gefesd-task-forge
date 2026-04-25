package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.StageStatus
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

@Entity
@Table(name = "stages")
data class StageEntity(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    val planId: UUID,

    @Column(nullable = false)
    val title: String,

    @Column(name = "order_index", nullable = false)
    val orderIndex: Int,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val status: StageStatus = StageStatus.PENDING,

    @Column(nullable = false)
    val progress: Int = 0,

    val deadline: LocalDate? = null,

    @Column(nullable = false)
    val createdAt: Instant = Instant.now(),

    @Column(nullable = false)
    val updatedAt: Instant = Instant.now(),
)
