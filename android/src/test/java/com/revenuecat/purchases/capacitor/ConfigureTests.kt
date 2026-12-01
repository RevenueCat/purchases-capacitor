package com.revenuecat.purchases.capacitor

import android.content.Context
import com.getcapacitor.Bridge
import com.getcapacitor.PluginCall
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.hybridcommon.configure
import io.mockk.Runs
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.mockkStatic
import io.mockk.unmockkAll
import io.mockk.verify
import org.junit.After
import org.junit.Before
import org.junit.Test

class ConfigureTests {
    private val plugin = PurchasesPlugin()
    private val context = mockk<Context>()
    private val configureCall = mockk<PluginCall>(relaxed = true)

    @Before
    fun setUp() {
        val bridge = mockk<Bridge>(relaxed = true)
        every { bridge.context } returns context
        every { context.applicationContext } returns context
        every { configureCall.getString("apiKey") } returns "test-api-key"

        mockkObject(Purchases.Companion)
        every { Purchases.sharedInstance } returns mockk(relaxed = true)
        mockkStatic(::configure)
        every {
            configure(
                any(), any(), any(), any(), any(), any(), any(), any(),
                any(), any(), any(), any(), any(), any(), any(), any(),
            )
        } just Runs

        plugin.setBridge(bridge)
    }

    @After
    fun tearDown() {
        unmockkAll()
    }

    @Test
    fun `forwards deviceIdentifierCollectionMode`() {
        every { configureCall.getString("deviceIdentifierCollectionMode") } returns "MANUAL_ONLY"

        plugin.configure(configureCall)

        verify {
            configure(
                context, "test-api-key", any(), any(), any(), any(), any(), any(),
                any(), any(), any(), any(), any(), any(), any(), "MANUAL_ONLY",
            )
        }
    }

    @Test
    fun `passes null device identifier options when unset`() {
        every { configureCall.getBoolean("automaticDeviceIdentifierCollectionEnabled") } returns null
        every { configureCall.getString("deviceIdentifierCollectionMode") } returns null

        plugin.configure(configureCall)

        verify {
            configure(
                context, "test-api-key", any(), any(), any(), any(), any(), any(),
                any(), any(), any(), null, any(), any(), any(), null,
            )
        }
    }
}
