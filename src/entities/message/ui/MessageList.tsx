import { useEffect, useMemo, useRef } from 'react'
import { useChatStore } from '../model/store'
import MessageItem from './MessageItem'

// Отображение списка сообщений
const MessageList = () => {
	const messages = useChatStore(state => state.messages)
	const lastMessageRef = useRef<HTMLDivElement>(null)

	// Мемоизация списка сообщений для оптимизации
	const messageItems = useMemo(
		() =>
			messages.map((message, index) => {
				const isLast = index === messages.length - 1
				return (
					<div key={message.id} ref={isLast ? lastMessageRef : null}>
						<MessageItem message={message} />
					</div>
				)
			}),
		[messages]
	)

	// Автоскролл при новых сообщениях
	useEffect(() => {
		if (lastMessageRef.current) {
			lastMessageRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
			})
		}
	}, [messages.length])

	if (messages.length === 0) {
		return (
			<div className='flex items-center justify-center h-full text-muted-foreground'>
				<p>Начните диалог, отправив сообщение</p>
			</div>
		)
	}

	return <div className='p-4 space-y-2'>{messageItems}</div>
}

export default MessageList
