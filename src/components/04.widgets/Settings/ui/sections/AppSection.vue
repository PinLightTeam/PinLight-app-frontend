<script setup lang="ts">
import { Capacitor } from '@capacitor/core'
import { storeToRefs } from 'pinia'
import { getDistribution } from '@/components/00.shared/lib/distribution'
import { preferenceLabel } from '@/components/00.shared/lib/theme'
import { useSettingsStore } from '@/components/00.shared/stores/settings'
import { checkForUpdates, downloadAndroidApp } from '@/components/02.features/app/AppUpdate'
import { openMapEditor } from '@/components/02.features/map/MapEditor'
import { openThemePicker } from '@/components/02.features/settings/ThemePicker'
import SettingsRow from '../kit/SettingsRow.vue'
import SettingsSection from '../kit/SettingsSection.vue'

const settings = useSettingsStore()
const {
  theme,
  mapDoubleTapAction,
  isAppNotificationsEnabled,
  isHapticsEnabled,
} = storeToRefs(settings)

const isNative = Capacitor.isNativePlatform()
const showDownloadApp = !isNative
const updateHint = ref('Скачать последнюю версию, если доступна')
getDistribution().then((store) => {
  if (store === 'rustore')
    updateHint.value = 'Открыть страницу в RuStore'
})
const showHaptics = false
</script>

<template>
  <settings-section title="Приложение">
    <settings-row
      link
      label="Тема оформления"
      :hint="preferenceLabel(theme)"
      @click="openThemePicker()"
    />

    <settings-row
      link
      label="Кнопки на карте"
      hint="Какие показывать, какие скрыть"
      chevron="app:edit"
      @click="openMapEditor('panel')"
    />

    <settings-row
      class="double-tap-setting"
      label="Двойной тап по карте"
    >
      <template #trailing>
        <div class="double-tap-setting__control">
          <select
            v-model="mapDoubleTapAction"
            class="double-tap-setting__select"
            aria-label="Двойной тап по карте"
          >
            <option value="zoom">
              Зум карты
            </option>
            <option value="create-mark">
              Создание метки
            </option>
          </select>
          <u-icon
            class="double-tap-setting__chevron"
            icon="app:chevron-down"
            width="16"
            aria-hidden="true"
          />
        </div>
      </template>
    </settings-row>

    <settings-row
      label="Уведомления приложения"
      hint="Всплывающие сообщения внутри приложения"
    >
      <template #trailing>
        <u-switch v-model="isAppNotificationsEnabled" />
      </template>
    </settings-row>

    <settings-row
      v-if="showHaptics"
      label="Вибрация"
      hint="Тактильный отклик на действия"
    >
      <template #trailing>
        <u-switch v-model="isHapticsEnabled" />
      </template>
    </settings-row>

    <settings-row
      v-if="showDownloadApp"
      link
      label="Скачать приложение"
      hint="Версия для Android (.apk)"
      chevron="app:download"
      @click="downloadAndroidApp()"
    />

    <settings-row
      v-if="isNative"
      link
      label="Проверить обновление"
      :hint="updateHint"
      chevron="app:refresh"
      @click="checkForUpdates()"
    />
  </settings-section>
</template>

<style lang="scss" scoped>
.settings-row.double-tap-setting {
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
}

.double-tap-setting__select {
  width: 100%;
  min-height: 40px;
  padding: 0 34px 0 10px;
  border: 1px solid var(--glass-border);
  border-radius: 10px;
  background: transparent;
  color: var(--text-color);
  font: inherit;
  cursor: pointer;
}

.double-tap-setting__control {
  position: relative;
  display: flex;
  align-items: center;
}

.double-tap-setting__chevron {
  position: absolute;
  right: 10px;
  pointer-events: none;
}
</style>
