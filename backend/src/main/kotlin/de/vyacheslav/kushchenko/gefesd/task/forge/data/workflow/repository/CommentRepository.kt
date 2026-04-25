package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.CommentEntity
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface CommentRepository : JpaRepository<CommentEntity, UUID> {
    fun findAllByTaskIdOrderByCreatedAtAsc(taskId: UUID): List<CommentEntity>
}
