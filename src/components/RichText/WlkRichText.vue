<script setup lang="ts">
import {ref, onMounted, onBeforeUnmount, watch, shallowRef, computed, type PropType} from 'vue'
import Quill, {type Range} from 'quill'
import 'quill/dist/quill.snow.css'
import type {ValidationRuleInterface} from "@/types";

// Define props
const props = defineProps({
	modules: {
		type: Object,
		default: () => ({}),
	},
	placeholder: {
		type: String,
		default: '',
		required: false,
	},
	readOnly: {
		type: Boolean,
		default: false,
		required: false,
	},
	status: {
		type: String,
		required: false,
		default: ''
	},
	statusClass: {
		type: String,
		required: false,
		default: ''
	},
	theme: {
		type: String,
		default: 'snow',
	},
	toolbar: {
		type: [Array, Boolean, Object],
		default: true
	},
	validationRules: {
		type: Array as PropType<ValidationRuleInterface[]>,
		required: false,
	},
})

// Define emits
const emit = defineEmits<{
	'update:modelValue': [html: string]
	'ready': [quill: Quill]
	'text-change': []
	'selection-change': [range: Range | null]
}>()

// Define refs
const rootRef = ref<HTMLElement | null>(null)
const editorRef = ref<HTMLElement | null>(null)
const quill = shallowRef<Quill | null>(null) // shallowRef: don't make Quill instance reactive

// Define model
const model = defineModel({
	type: String,
	required: true,
});

// Define data
// Quill renders its dropdown toolbar buttons without an accessible name
const pickerNames: Record<string, string> = {
	'ql-header': 'Text style',
	'ql-font': 'Font',
	'ql-size': 'Font size',
	'ql-align': 'Text alignment',
	'ql-color': 'Text colour',
	'ql-background': 'Background colour',
}

// Define computed
const statusMessageClass = computed(() => {
	// Look at status types
	if (props.statusClass !== null && props.statusClass.length > 0) {
		return `status-message ${props.statusClass}`;
	}

	// Default
	return "status-message";
});

// Define functions
function nameToolbarPickers() {
	for (const picker of rootRef.value?.querySelectorAll('.ql-picker') ?? []) {
		const name = Object.entries(pickerNames).find(([cls]) => picker.classList.contains(cls))?.[1]
		const label = picker.querySelector('.ql-picker-label')
		if (name && label && !label.hasAttribute('aria-label')) {
			label.setAttribute('aria-label', name)
		}
	}
}

// onMounted
onMounted(() => {
	if (!editorRef.value) return

	const instance = new Quill(editorRef.value, {
		theme: props.theme,
		placeholder: props.placeholder,
		readOnly: props.readOnly,
		modules: {
			toolbar: props.toolbar,
			...props.modules
		}
	})
	quill.value = instance

	if (props.modelValue) {
		instance.clipboard.dangerouslyPasteHTML(props.modelValue)
	}

	instance.on('text-change', () => {
		emit('update:modelValue', instance.root.innerHTML)
		emit('text-change')
	})

	instance.on('selection-change', (range: Range | null) => {
		emit('selection-change', range)
	})

	nameToolbarPickers()

	emit('ready', instance)
})

// Sync external changes into Quill (e.g. programmatic reset)
watch(() => model.value, (newVal) => {
	if (quill.value && newVal !== quill.value.root.innerHTML) {
		quill.value.clipboard.dangerouslyPasteHTML(newVal || '')
	}
})

watch(() => props.readOnly, (val) => {
	quill.value?.enable(!val)
});

onBeforeUnmount(() => {
	quill.value = null
});

defineExpose({quill});
</script>

<template>
	<div class="wlk-rich-text" ref="rootRef">
		<div ref="editorRef"></div>
		<div role="alert"
			 :class="statusMessageClass">
			{{ status }}
		</div>
	</div>
</template>

<style>
/* Quill snow hardcodes light colours; map them onto the whelk tokens so dark mode works */
.ql-toolbar.ql-snow,
.ql-container.ql-snow {
	border-color: var(--wlk-border-color);
}

.ql-container.ql-snow {
	background-color: var(--wlk-rte-bg, var(--wlk-bg-surface));
	color: var(--wlk-text);
}

.ql-snow .ql-stroke {
	stroke: var(--wlk-text);
}

.ql-snow .ql-fill,
.ql-snow .ql-stroke.ql-fill {
	fill: var(--wlk-text);
}

.ql-snow .ql-picker,
.ql-snow .ql-picker-label {
	color: var(--wlk-text);
}

.ql-snow .ql-picker-options,
.ql-snow .ql-tooltip {
	background-color: var(--wlk-rte-bg, var(--wlk-bg-surface));
	color: var(--wlk-text);
	border-color: var(--wlk-border-color);
}

.ql-snow .ql-tooltip input[type=text] {
	background-color: var(--wlk-rte-bg, var(--wlk-bg-surface));
	color: var(--wlk-text);
	border-color: var(--wlk-border-color);
}

.ql-editor.ql-blank::before {
	color: var(--wlk-text-muted);
}
</style>