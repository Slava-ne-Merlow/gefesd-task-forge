package de.vyacheslav.kushchenko.gefesd.task.forge.web.controller

import de.vyacheslav.kushchenko.gefesd.task.forge.api.AnalyticsApi
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.DashboardSummaryDto
import de.vyacheslav.kushchenko.gefesd.task.forge.api.model.TeamWorkloadDto
import de.vyacheslav.kushchenko.gefesd.task.forge.service.AnalyticsService
import de.vyacheslav.kushchenko.gefesd.task.forge.util.ok
import de.vyacheslav.kushchenko.gefesd.task.forge.web.security.annotation.ManagerOrAdmin
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component

@Component
class AnalyticsController(
    private val analyticsService: AnalyticsService,
) : AnalyticsApi {
    @ManagerOrAdmin
    override fun getDashboardSummary(): ResponseEntity<DashboardSummaryDto> =
        analyticsService.getDashboardSummary().ok()

    @ManagerOrAdmin
    override fun getTeamWorkload(): ResponseEntity<List<TeamWorkloadDto>> =
        analyticsService.getTeamWorkload().ok()
}
