import { useChatStore } from '@/entities/message'
import MessageList from '@/entities/message/ui/MessageList'
import { startStreamGeneration } from '@/features/stream-generator'
import { useAutoScroll } from '@/features/useAutoScroll'
import { cn } from '@/lib/utils'
import React, { useRef, useState, type RefObject } from 'react'

const ChatWidget = () => {
	const [inputValue, setInputValue] = useState('')
	const messages = useChatStore(state => state.messages)
	const isStreaming = useChatStore(state => state.isStreaming)
	const addMessage = useChatStore(state => state.addMessage)
	const stopStreaming = useChatStore(state => state.stopStreaming)

	const scrollContainerRef = useRef<HTMLDivElement>(null)

	// Автоскролл работает только во время стриминга
	useAutoScroll(scrollContainerRef as RefObject<HTMLDivElement>, isStreaming)

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault()

		// Проверка на пустое сообщение или стриминг
		if (!inputValue.trim() || isStreaming) {
			return
		}

		// Добавляем сообщение пользователя
		addMessage('user', inputValue.trim())

		// Очищаем поле ввода
		setInputValue('')

		// Добавляем пустое сообщение ассистента для стриминга
		const assistantMessageId = addMessage('assistant', '')

		// Начинаем стриминг
		setTimeout(() => {
			startStreamGeneration(assistantMessageId)
		}, 100)
	}

	// Обработка нажатия Enter
	const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		// Проверка на нажатие Enter без Shift
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault()
			handleSubmit(e)
		}
	}

	// Обработка остановки генерации
	const handleStopGenerate = () => {
		// Останавливаем стриминг
		stopStreaming()
	}

	return (
		<div className='flex flex-col h-screen bg-background'>
			{/* Заголовок с кнопками */}
			<div className='border-b border-border p-4 flex items-center justify-between'>
				<h1 className='text-xl font-semibold'>AI Chat Interface</h1>
				<div className='flex gap-2'>
					{isStreaming ? (
						<button
							onClick={handleStopGenerate}
							className='px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors'
							type='button'
							tabIndex={0}
							aria-label='Остановить генерацию'>
							Stop Generating
						</button>
					) : (
						<button
							onClick={() => {
								if (
									messages.length === 0 ||
									messages[messages.length - 1].role === 'user'
								) {
									const assistantMessageId = addMessage('assistant', '')
									setTimeout(() => {
										startStreamGeneration(assistantMessageId)
									}, 100)
								}
							}}
							disabled={isStreaming}
							className='px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
							type='button'
							tabIndex={0}
							aria-label='Сгенерировать ответ'>
							Generate
						</button>
					)}
				</div>
			</div>

			{/* Список сообщений */}
			<div ref={scrollContainerRef} className='flex-1 overflow-y-auto min-h-0'>
				<MessageList />
			</div>

			{/* Форма ввода */}
			<div className='border-t border-border p-4'>
				<form onSubmit={handleSubmit} className='flex gap-2'>
					<textarea
						value={inputValue}
						onChange={e => setInputValue(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder={
							isStreaming
								? 'Генерация ответа...'
								: 'Введите сообщение (Enter для отправки, Shift+Enter для новой строки)'
						}
						disabled={isStreaming}
						className={cn(
							'flex-1 min-h-[60px] max-h-[200px] px-4 py-2 rounded-md border border-input bg-background text-foreground',
							'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
							'disabled:opacity-50 disabled:cursor-not-allowed resize-y'
						)}
						aria-label='Поле ввода сообщения'
						tabIndex={0}
					/>
					<button
						type='submit'
						disabled={!inputValue.trim() || isStreaming}
						className={cn(
							'px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors',
							'disabled:opacity-50 disabled:cursor-not-allowed',
							'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
						)}
						tabIndex={0}
						aria-label='Отправить сообщение'>
						Send
					</button>
				</form>
			</div>
		</div>
	)
}

export default ChatWidget
