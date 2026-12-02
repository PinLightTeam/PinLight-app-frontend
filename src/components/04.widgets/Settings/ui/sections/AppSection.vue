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

const doubleTapOptions = [
  { value: 'zoom', label: 'Зум карты' },
  { value: 'create-mark', label: 'Создание метки' },
] as const

const doubleTapInputName = useId()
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
        <div
          class="double-tap-setting__options"
          role="radiogroup"
          aria-label="Двойной тап по карте"
        >
          <label
            v-for="option in doubleTapOptions"
            :key="option.value"
            class="double-tap-setting__option"
          >
            <input
              v-model="mapDoubleTapAction"
              type="radio"
              :name="doubleTapInputName"
              :value="option.value"
            >
            <span>{{ option.label }}</span>
          </label>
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
  gap: 8px;
}

.double-tap-setting__options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.double-tap-setting__option {
  position: relative;

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  span {
    display: grid;
    height: 100%;
    min-height: 44px;
    place-items: center;
    padding: 6px;
    border: 1px solid var(--border-subtle);
    border-radius: 10px;
    background: var(--surface-subtle);
    text-align: center;
    @include value-text(13px, var(--text-color), 600);
  }

  input:checked + span {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 16%, var(--surface-subtle));
    box-shadow: inset 0 0 0 1px var(--primary-color);
  }

  input:focus-visible + span {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
}
</style>
