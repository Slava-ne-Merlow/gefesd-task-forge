package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.TaskPriority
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
import java.util.UUID

@Entity
@Table(name = "task_templates")
data class TaskTemplateEntity(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    val title: String,

    @Column(columnDefinition = "text")
    val description: String? = null,

    @Column(nullable = false)
    val defaultEstimatedHours: BigDecimal = BigDecimal.ZERO,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val defaultPriority: TaskPriority = TaskPriority.MEDIUM,

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "task_template_checklist", joinColumns = [JoinColumn(name = "template_id")])
    @OrderColumn(name = "position")
    @Column(name = "item", nullable = false)
    val checklist: List<String> = emptyList(),

    @Column(nullable = false)
    val createdAt: Instant = Instant.now(),

    @Column(nullable = false)
    val updatedAt: Instant = Instant.now(),
)
