
import type { FC } from 'react'
import React from 'react'

export interface IHeaderProps {
  title: string
  isMobile?: boolean
  onShowSideBar?: () => void
  onCreateNewChat?: () => void
}

const Header: FC<IHeaderProps> = () => {
  return null
}

export default React.memo(Header)
