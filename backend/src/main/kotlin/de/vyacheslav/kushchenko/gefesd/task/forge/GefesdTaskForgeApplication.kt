package de.vyacheslav.kushchenko.gefesd.task.forge

import org.springframework.boot.SpringApplication
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.ConfigurableApplicationContext

@SpringBootApplication
class GefesdTaskForgeApplication

fun main(args: Array<String>) {
    runApplication<GefesdTaskForgeApplication>(*args)
}

fun run(
    args: Array<String>,
    init: SpringApplication.() -> Unit = {},
): ConfigurableApplicationContext {
    return runApplication<GefesdTaskForgeApplication>(*args, init = init)
}
