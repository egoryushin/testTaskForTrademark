import React from 'react'

interface MarkdownSegment {
	type: 'text' | 'bold' | 'code'
	content: string
}

// Простой парсер Markdown для **bold** и ```code```
export const parseMarkdown = (text: string): MarkdownSegment[] => {
	const segments: MarkdownSegment[] = []
	let currentIndex = 0

	// Регулярка для кодовых блоков (```code```)
	const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g

	// Регулярка для bold (**text**)
	const boldRegex = /\*\*(.+?)\*\*/g

	const codeMatches: Array<{
		start: number
		end: number
		lang: string
		code: string
	}> = []
	let codeMatch

	// Находим все кодовые блоки
	while ((codeMatch = codeBlockRegex.exec(text)) !== null) {
		codeMatches.push({
			start: codeMatch.index,
			end: codeMatch.index + codeMatch[0].length,
			lang: codeMatch[1] || '',
			code: codeMatch[2],
		})
	}

	// Находим все bold фрагменты
	const boldMatches: Array<{ start: number; end: number; text: string }> = []
	let boldMatch: RegExpExecArray | null = null

	while ((boldMatch = boldRegex.exec(text)) !== null) {
		// Проверяем, не находится ли bold внутри кодового блока
		const isInsideCodeBlock = codeMatches.some(
			code =>
				boldMatch && boldMatch.index >= code.start && boldMatch.index < code.end
		)

		if (!isInsideCodeBlock) {
			boldMatches.push({
				start: boldMatch.index,
				end: boldMatch.index + boldMatch[0].length,
				text: boldMatch[1],
			})
		}
	}

	// Объединяем все совпадения и сортируем по позиции
	const allMatches = [
		...codeMatches.map(m => ({ ...m, type: 'code' as const })),
		...boldMatches.map(m => ({ ...m, type: 'bold' as const })),
	].sort((a, b) => a.start - b.start)

	// Разбиваем текст на сегменты
	for (const match of allMatches) {
		// Добавляем обычный текст до совпадения
		if (match.start > currentIndex) {
			const textSegment = text.substring(currentIndex, match.start)
			if (textSegment) {
				segments.push({ type: 'text', content: textSegment })
			}
		}

		// Добавляем совпадение
		if (match.type === 'code') {
			segments.push({
				type: 'code',
				content: (match as { code: string; lang: string }).code,
			})
		} else {
			segments.push({
				type: 'bold',
				content: (match as { text: string }).text,
			})
		}

		currentIndex = match.end
	}

	// Добавляем оставшийся текст
	if (currentIndex < text.length) {
		const textSegment = text.substring(currentIndex)
		if (textSegment) {
			segments.push({ type: 'text', content: textSegment })
		}
	}

	// Если не было совпадений, возвращаем весь текст как один сегмент
	if (segments.length === 0) {
		segments.push({ type: 'text', content: text })
	}

	return segments
}

// Рендерит Markdown сегменты в React элементы
export const renderMarkdown = (text: string): React.ReactNode => {
	const segments = parseMarkdown(text)

	return segments.map((segment, index) => {
		if (segment.type === 'bold') {
			return <strong key={index}>{segment.content}</strong>
		}

		if (segment.type === 'code') {
			return (
				<pre
					key={index}
					className='bg-muted p-4 rounded-md my-2 overflow-x-auto'>
					<code className='text-sm'>{segment.content}</code>
				</pre>
			)
		}

		// Обычный текст, разбиваем на строки для сохранения форматирования
		const lines = segment.content.split('\n')
		return (
			<span key={index}>
				{lines.map((line, lineIndex) => (
					<React.Fragment key={lineIndex}>
						{line}
						{lineIndex < lines.length - 1 && <br />}
					</React.Fragment>
				))}
			</span>
		)
	})
}
