package de.vyacheslav.kushchenko.gefesd.task.forge.service

import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreatePlanRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanDetailsDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdatePlanRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.data.user.model.User
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.dao.PlanEntity
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.PlanStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.enum.StageStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.PlanRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.StageRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.data.workflow.repository.TaskRepository
import de.vyacheslav.kushchenko.gefesd.task.forge.web.exception.base.NotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanStatus as ApiPlanStatus

@Service
class PlanService(
    private val planRepository: PlanRepository,
    private val stageRepository: StageRepository,
    private val taskRepository: TaskRepository,
    private val userService: UserService,
    private val accessService: WorkflowAccessService,
) {
    fun getEntity(planId: UUID): PlanEntity =
        planRepository.findById(planId).orElseThrow { NotFoundException("Plan not found") }

    fun getPlans(user: User, status: ApiPlanStatus?): List<PlanDto> {
        val requestedStatus = status?.let { PlanStatus.valueOf(it.name) }
        val plans = if (accessService.canManage(user)) {
            requestedStatus?.let { planRepository.findAllByStatusOrderByUpdatedAtDesc(it) }
                ?: planRepository.findAllByOrderByUpdatedAtDesc()
        } else {
            val userId = user.id ?: return emptyList()
            val assignedPlanIds = taskRepository.findAllByAssigneeIdOrderByDeadlineAsc(userId).map { it.planId }.toSet()
            val visiblePlanIds = assignedPlanIds + planRepository.findAllByOrderByUpdatedAtDesc()
                .filter { it.createdById == userId }
                .map { it.id }

            if (visiblePlanIds.isEmpty()) {
                emptyList()
            } else {
                planRepository.findAllByIdInOrderByUpdatedAtDesc(visiblePlanIds)
            }.filter { requestedStatus == null || it.status == requestedStatus }
        }

        val names = userService.getDisplayNames(plans.map { it.createdById }.toSet())
        return plans.map { it.toDto(names[it.createdById].orEmpty()) }
    }

    fun getPlan(planId: UUID, user: User): PlanDetailsDto {
        val plan = getEntity(planId)
        accessService.ensureCanViewPlan(user, plan)
        val stages = stageRepository.findAllByPlanIdOrderByOrderIndexAsc(plan.id).map { it.toDto() }
        val creatorName = userService.getDisplayNames(setOf(plan.createdById))[plan.createdById].orEmpty()
        return plan.toDetailsDto(creatorName, stages)
    }

    @Transactional
    fun createPlan(request: CreatePlanRequest, user: User): PlanDto {
        accessService.ensureCanManage(user)
        val now = Instant.now()
        val plan = planRepository.save(
            PlanEntity(
                title = request.title,
                description = request.description,
                startDate = request.startDate,
                deadline = request.deadline,
                createdById = user.id!!,
                createdAt = now,
                updatedAt = now,
            )
        )

        return plan.toDto(user.name)
    }

    @Transactional
    fun updatePlan(planId: UUID, request: UpdatePlanRequest, user: User): PlanDto {
        accessService.ensureCanManage(user)
        val plan = getEntity(planId)
        val updated = planRepository.save(
            plan.copy(
                title = request.title ?: plan.title,
                description = request.description ?: plan.description,
                status = request.status?.let { PlanStatus.valueOf(it.name) } ?: plan.status,
                startDate = request.startDate ?: plan.startDate,
                deadline = request.deadline ?: plan.deadline,
                updatedAt = Instant.now(),
            )
        )

        val creatorName = userService.getDisplayNames(setOf(updated.createdById))[updated.createdById].orEmpty()
        return updated.toDto(creatorName)
    }

    @Transactional
    fun deletePlan(planId: UUID, user: User) {
        accessService.ensureCanManage(user)
        getEntity(planId)
        planRepository.deleteById(planId)
    }

    @Transactional
    fun recomputePlanProgress(planId: UUID): PlanEntity {
        val plan = getEntity(planId)
        if (plan.status == PlanStatus.ARCHIVED) {
            return plan
        }

        val stages = stageRepository.findAllByPlanIdOrderByOrderIndexAsc(planId)
        val progress = if (stages.isEmpty()) {
            0
        } else {
            stages.map { it.progress }.average().toInt()
        }
        val status = when {
            stages.isNotEmpty() && stages.all { it.status == StageStatus.COMPLETED } -> PlanStatus.COMPLETED
            stages.any { it.status == StageStatus.ACTIVE } -> PlanStatus.ACTIVE
            else -> PlanStatus.PLANNED
        }

        return planRepository.save(plan.copy(progress = progress, status = status, updatedAt = Instant.now()))
    }
}
