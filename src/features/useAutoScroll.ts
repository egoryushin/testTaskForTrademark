import { useChatStore } from '@/entities/message'
import { useEffect, useRef } from 'react'

// Хук для автоскролла
export const useAutoScroll = (
	containerRef: React.RefObject<HTMLDivElement>,
	enabled: boolean
) => {
	const messages = useChatStore(state => state.messages)
	const isStreaming = useChatStore(state => state.isStreaming)
	const userScrolledUpRef = useRef(false)
	const lastScrollTopRef = useRef(0)

	useEffect(() => {
		const container = containerRef.current
		if (!container || !enabled) return

		// Проверка скролла
		const handleScroll = () => {
			const currentScrollTop = container.scrollTop
			const scrollHeight = container.scrollHeight
			const clientHeight = container.clientHeight

			// Если скролл вверх
			if (currentScrollTop < lastScrollTopRef.current) {
				userScrolledUpRef.current = true
			}

			// Если пользователь доскроллил до самого низа, включаем автоскролл обратно
			const isNearBottom = scrollHeight - currentScrollTop - clientHeight < 100
			if (isNearBottom) {
				userScrolledUpRef.current = false
			}

			lastScrollTopRef.current = currentScrollTop
		}

		container.addEventListener('scroll', handleScroll, { passive: true })

		return () => {
			container.removeEventListener('scroll', handleScroll)
		}
	}, [containerRef, enabled])

	// Автоскролл при новых сообщениях или во время стриминга
	useEffect(() => {
		const container = containerRef.current
		if (!container || !enabled || userScrolledUpRef.current) return

		// Небольшая задержка для того, чтобы DOM успел обновиться
		const timeoutId = setTimeout(() => {
			container.scrollTo({
				top: container.scrollHeight,
				behavior: 'smooth',
			})
		}, 50)

		return () => clearTimeout(timeoutId)
	}, [messages.length, isStreaming, containerRef, enabled])
}
