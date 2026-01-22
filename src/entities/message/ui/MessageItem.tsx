import { cn } from '@/lib/utils'
import { renderMarkdown } from '@/shared/lib/markdown.tsx'
import { memo } from 'react'
import type { Message } from '../model/types'

interface MessageItemProps {
	message: Message
}

// Компонент для отображения отдельного сообщения
const MessageItem = memo(({ message }: MessageItemProps) => {
	const isUser = message.role === 'user'
	const isStreaming = message.status === 'streaming'

	return (
		<div
			className={cn(
				'flex w-full mb-4',
				isUser ? 'justify-end' : 'justify-start'
			)}>
			<div
				className={cn(
					'max-w-[80%] rounded-lg px-4 py-3',
					isUser
						? 'bg-primary text-primary-foreground'
						: 'bg-muted text-foreground',
					isStreaming && 'animate-pulse'
				)}>
				<div className='text-sm whitespace-pre-wrap break-words'>
					{renderMarkdown(message.content)}
				</div>
				{isStreaming && (
					<span className='inline-block w-2 h-4 bg-current ml-1 animate-pulse' />
				)}
			</div>
		</div>
	)
})

MessageItem.displayName = 'MessageItem'

export default MessageItem
