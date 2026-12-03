// From Mocha Habits (frontend/src/components/user-avatar.tsx)
import { Avatar, AvatarFallback, AvatarImage } from '@mocha/design-system'

interface UserAvatarProps {
  name: string
  avatarUrl?: string | null
  className?: string
  fallbackClassName?: string
}

export function UserAvatar({
  name,
  avatarUrl,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const initial = (name.trim().charAt(0) || '?').toUpperCase()

  return (
    <Avatar className={className}>
      {avatarUrl && (
        <AvatarImage
          src={avatarUrl}
          alt={name}
          className="aspect-square size-full object-cover"
        />
      )}
      <AvatarFallback className={fallbackClassName}>{initial}</AvatarFallback>
    </Avatar>
  )
}
