package de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository

import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.TaskTemplateEntity
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface TaskTemplateRepository : JpaRepository<TaskTemplateEntity, UUID> {
    fun findAllByOrderByTitleAsc(): List<TaskTemplateEntity>
}
