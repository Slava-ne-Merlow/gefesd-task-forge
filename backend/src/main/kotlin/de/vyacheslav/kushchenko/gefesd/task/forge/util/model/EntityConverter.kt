package de.vyacheslav.kushchenko.gefesd.task.forge.util.model

interface EntityConverter<K, V> {
    fun V.asModel(): K

    fun K.asEntity(): V
}
