/*****************************************************************************
 * Open MCT, Copyright (c) 2014-2026, United States Government
 * as represented by the Administrator of the National Aeronautics and Space
 * Administration. All rights reserved.
 *
 * Open MCT is licensed under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * http://www.apache.org/licenses/LICENSE-2.0.
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations
 * under the License.
 *
 * Open MCT includes source code licensed under additional open source
 * licenses. See the Open Source Licenses file (LICENSES.md) included with
 * this source code distribution or the Licensing information page available
 * at runtime from the About dialog for additional information.
 *****************************************************************************/

import { pluginFixtures } from 'openmct-e2e';

const { test, expect } = pluginFixtures;

async function openBatteryTabs(page, eagerLoad) {
    await page.goto('./');
    await expect(page.getByLabel('Expand myproject')).toBeVisible();

    await page.evaluate(async (keepAlive) => {
        const { objects, router } = window.openmct;
        const tabs = {
            identifier: objects.parseKeyString('battery-tabs'),
            name: 'Battery tabs',
            type: 'tabs',
            location: 'mine',
            keep_alive: keepAlive,
            composition: [
                objects.parseKeyString('taxonomy:~myproject~Battery1_Temp'),
                objects.parseKeyString('taxonomy:~myproject~Battery1_Voltage')
            ]
        };

        await objects.save(tabs);
        router.navigate(`#/browse/${tabs.location}/${tabs.identifier.key}`);
    }, eagerLoad);

    return {
        temperature: page.getByLabel('Battery1_Temp Object View', { exact: true }),
        voltage: page.getByLabel('Battery1_Voltage Object View', { exact: true })
    };
}

test.describe('Telemetry tabs @yamcs', () => {
    test('Switching tabs unloads inactive views when Eager Load Tabs is off', async ({ page }) => {
        const { temperature, voltage } = await openBatteryTabs(page, false);
        await expect(temperature).toBeVisible();

        // Background views can only mount after the tabs layout has measured their container.
        const background = page.locator('.c-tabs-view__object-holder--hidden');
        await expect(background).toHaveAttribute('style', /width:\s*\d+px/);
        await expect(voltage).not.toBeAttached();

        await page.getByRole('tab', { name: 'Battery1_Voltage tab' }).click();
        await expect(voltage).toBeVisible();
        // A hidden view can still request telemetry when the time bounds change.
        await expect(temperature).not.toBeAttached();

        await page.getByRole('tab', { name: 'Battery1_Temp tab' }).click();
        await expect(temperature).toBeVisible();
        await expect(voltage).not.toBeAttached();
    });

    test('Both views load and stay mounted when Eager Load Tabs is on', async ({ page }) => {
        const { temperature, voltage } = await openBatteryTabs(page, true);
        await expect(temperature).toBeVisible();
        await expect(voltage).toBeAttached();
        await expect(voltage).toBeHidden();

        await page.getByRole('tab', { name: 'Battery1_Voltage tab' }).click();
        await expect(voltage).toBeVisible();
        await expect(temperature).toBeHidden();
        await expect(temperature).toBeAttached();
    });
});
