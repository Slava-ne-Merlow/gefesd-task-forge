package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.PlanStatus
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
@Table(name = "plans")
data class PlanEntity(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    val title: String,

    @Column(columnDefinition = "text")
    val description: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val status: PlanStatus = PlanStatus.PLANNED,

    @Column(nullable = false)
    val progress: Int = 0,

    val startDate: LocalDate? = null,

    val deadline: LocalDate? = null,

    @Column(nullable = false)
    val createdById: UUID,

    @Column(nullable = false)
    val createdAt: Instant = Instant.now(),

    @Column(nullable = false)
    val updatedAt: Instant = Instant.now(),
)
