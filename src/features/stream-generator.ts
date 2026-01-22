import { useChatStore } from '@/entities/message'
import {
	CHUNK_SIZE,
	LOREM_WORDS,
	STREAM_INTERVAL_MS,
	TARGET_WORDS,
} from '@/shared/config/constants'

// Генерация случайного куска текста
const generateChunk = (): string => {
	let chunk = ''
	while (chunk.length < CHUNK_SIZE) {
		const word = LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
		chunk += word + ' '
	}
	return chunk.slice(0, CHUNK_SIZE).trimEnd()
}

// Генерация кода-блока для разнообразия
const generateCodeBlock = (): string => {
	const codeSnippets = [
		'const handleClick = () => {',
		'  console.log("Hello");',
		'};',
		'',
		'function calculate(a, b) {',
		'  return a + b;',
		'}',
		'',
		'export const Component = () => {',
		'  return <div>Test</div>;',
		'};',
	]

	const randomCode =
		codeSnippets[Math.floor(Math.random() * codeSnippets.length)]
	return `\n\`\`\`typescript\n${randomCode}\n\`\`\`\n`
}

// Начало стриминга
export const startStreamGeneration = (messageId: string): void => {
	const store = useChatStore.getState()

	if (store.isStreaming) {
		return
	}

	let generatedWords = 0
	let shouldAddCodeBlock = Math.random() > 0.7 // 30% шанс добавить код-блок

	const intervalId = window.setInterval(() => {
		const currentStore = useChatStore.getState()

		// Проверяем, не остановлен ли стриминг
		if (
			!currentStore.isStreaming ||
			currentStore.streamIntervalId !== intervalId
		) {
			clearInterval(intervalId)
			return
		}

		let chunk = ''

		// Периодически добавляем код-блоки и форматирование
		if (shouldAddCodeBlock && generatedWords % 100 === 0) {
			chunk += generateCodeBlock()
			shouldAddCodeBlock = false
		}

		// Добавляем обычный текст
		const textChunk = generateChunk()
		chunk += textChunk

		// Иногда добавляем **bold** для демонстрации Markdown
		if (Math.random() > 0.9) {
			const boldWord =
				LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
			chunk = chunk.replace(
				new RegExp(`\\b${boldWord}\\b`, 'g'),
				`**${boldWord}**`
			)
		}

		// Добавляем чанк к сообщению
		currentStore.appendToMessage(messageId, chunk)

		// Подсчитываем слова (примерно)
		generatedWords += textChunk.split(' ').length

		// Останавливаем когда достигли целевого количества слов
		if (generatedWords >= TARGET_WORDS) {
			currentStore.stopStreaming()
			clearInterval(intervalId)
		}

		// Случайно решаем, добавлять ли код-блок в следующий раз
		if (Math.random() > 0.95) {
			shouldAddCodeBlock = true
		}
	}, STREAM_INTERVAL_MS)

	store.startStreaming(intervalId)
}
