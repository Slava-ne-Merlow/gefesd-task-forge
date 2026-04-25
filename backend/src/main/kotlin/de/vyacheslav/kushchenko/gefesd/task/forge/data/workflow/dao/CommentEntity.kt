package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "comments")
data class CommentEntity(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    val taskId: UUID,

    @Column(nullable = false)
    val authorId: UUID,

    @Column(nullable = false, columnDefinition = "text")
    val text: String,

    @Column(nullable = false)
    val createdAt: Instant = Instant.now(),
)
