<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { mergeThemeClass, useThemeClasses } from "../../composables/useThemeClasses.ts";

const props = withDefaults(
  defineProps<{
    id?: string;
    modelValue?: string;
    type?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    autofocus?: boolean;
    class?: string;
  }>(),
  {
    modelValue: "",
    type: "text",
    disabled: false,
    required: false,
    invalid: false,
    autofocus: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
}>();

const inputEl = ref<HTMLInputElement | null>(null);
const theme = useThemeClasses();

const classes = computed(() =>
  mergeThemeClass(
    props.invalid ? "jse-input jse-input-invalid" : "jse-input",
    theme.value.input,
    props.class,
  ),
);

onMounted(() => {
  if (props.autofocus && inputEl.value) {
    inputEl.value.focus();
    inputEl.value.select();
  }
});

const handleInput = (event: Event) => {
  emit("update:modelValue", (event.target as HTMLInputElement).value);
};
</script>

<template>
  <input
    ref="inputEl"
    :id="id"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :aria-invalid="invalid || undefined"
    :class="classes"
    @input="handleInput"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
    @keydown="emit('keydown', $event)"
  />
</template>
