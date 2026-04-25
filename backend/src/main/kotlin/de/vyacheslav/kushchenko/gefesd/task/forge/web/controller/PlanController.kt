package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.PlansApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.CreatePlanRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanDetailsDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.PlanStatus
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.UpdatePlanRequest
import de.vyacheslav.kushchenko.gefesd.task.forge.service.PlanService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.getRequestUser
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.Authorized
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.ManagerOrAdmin
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component

@Component
class PlanController(
    private val planService: PlanService,
) : PlansApi {
    @ManagerOrAdmin
    override fun createPlan(createPlanRequest: CreatePlanRequest): ResponseEntity<PlanDto> =
        planService.createPlan(createPlanRequest, getRequestUser()).ok()

    @ManagerOrAdmin
    override fun deletePlan(planId: java.util.UUID): ResponseEntity<Unit> {
        planService.deletePlan(planId, getRequestUser())
        return ResponseEntity.noContent().build()
    }

    @Authorized
    override fun getPlan(planId: java.util.UUID): ResponseEntity<PlanDetailsDto> =
        planService.getPlan(planId, getRequestUser()).ok()

    @Authorized
    override fun getPlans(status: PlanStatus?): ResponseEntity<List<PlanDto>> =
        planService.getPlans(getRequestUser(), status).ok()

    @ManagerOrAdmin
    override fun updatePlan(planId: java.util.UUID, updatePlanRequest: UpdatePlanRequest): ResponseEntity<PlanDto> =
        planService.updatePlan(planId, updatePlanRequest, getRequestUser()).ok()
}
