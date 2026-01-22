import { create } from 'zustand'
import type { Message, MessageRole } from './types'

interface ChatStore {
	messages: Message[]
	isStreaming: boolean
	streamIntervalId: number | null

	addMessage: (role: MessageRole, content: string) => string
	appendToMessage: (messageId: string, content: string) => void
	startStreaming: (intervalId: number) => void
	stopStreaming: () => void
	updateMessageStatus: (messageId: string, status: Message['status']) => void
}

// Функция для генерации уникального ID для сообщения
const generateId = () =>
	`msg-${Date.now()}-${Math.random()
		.toString(36)
		.slice(2, 2 + length)}`

export const useChatStore = create<ChatStore>((set, get) => ({
	messages: [],
	isStreaming: false,
	streamIntervalId: null,

	// Функция для добавления нового сообщения
	addMessage: (role, content) => {
		const message: Message = {
			id: generateId(),
			role,
			content,
			status: role === 'assistant' ? 'streaming' : 'completed',
			timestamp: Date.now(),
		}

		// Добавляем новое сообщение в список
		set(state => ({
			messages: [...state.messages, message],
		}))

		// Возвращаем ID нового сообщения
		return message.id
	},

	// Функция для добавления текста к существующему сообщению
	appendToMessage: (messageId, content) => {
		set(state => ({
			messages: state.messages.map(msg =>
				msg.id === messageId ? { ...msg, content: msg.content + content } : msg
			),
		}))
	},

	// Функция для начала стриминга
	startStreaming: intervalId => {
		set({ isStreaming: true, streamIntervalId: intervalId })
	},

	// Функция для остановки стриминга
	stopStreaming: () => {
		const { streamIntervalId } = get()
		if (streamIntervalId !== null) {
			clearInterval(streamIntervalId)
		}

		// Обновляем состояние стриминга и статусы сообщений
		set(state => ({
			isStreaming: false,
			streamIntervalId: null,
			messages: state.messages.map(msg =>
				msg.status === 'streaming' ? { ...msg, status: 'completed' } : msg
			),
		}))
	},

	// Функция для обновления статуса сообщения
	updateMessageStatus: (messageId, status) => {
		// Обновляем статус сообщения
		set(state => ({
			messages: state.messages.map(msg =>
				msg.id === messageId ? { ...msg, status } : msg
			),
		}))
	},
}))
