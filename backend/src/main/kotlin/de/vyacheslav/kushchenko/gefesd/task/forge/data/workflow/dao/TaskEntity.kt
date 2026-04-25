package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskPriority
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskStatus
import jakarta.persistence.CollectionTable
import jakarta.persistence.Column
import jakarta.persistence.ElementCollection
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OrderColumn
import jakarta.persistence.Table
import java.math.BigDecimal
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

@Entity
@Table(name = "tasks")
data class TaskEntity(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    val planId: UUID,

    @Column(nullable = false)
    val stageId: UUID,

    @Column(nullable = false)
    val title: String,

    @Column(columnDefinition = "text")
    val description: String? = null,

    val assigneeId: UUID? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val status: TaskStatus = TaskStatus.TODO,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val priority: TaskPriority = TaskPriority.MEDIUM,

    @Column(nullable = false)
    val estimatedHours: BigDecimal = BigDecimal.ZERO,

    @Column(nullable = false)
    val spentHours: BigDecimal = BigDecimal.ZERO,

    val deadline: LocalDate? = null,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "task_attachments", joinColumns = [JoinColumn(name = "task_id")])
    @OrderColumn(name = "position")
    @Column(name = "attachment", nullable = false)
    val attachments: List<String> = emptyList(),

    @Column(nullable = false)
    val createdAt: Instant = Instant.now(),

    @Column(nullable = false)
    val updatedAt: Instant = Instant.now(),
)
