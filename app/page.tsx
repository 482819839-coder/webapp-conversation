import type { FC } from 'react'
import React from 'react'

import type { IMainProps } from '@/app/components'
import Main from '@/app/components'
import FirstLetter from '@/app/components/first-letter'

const App: FC<IMainProps> = ({
  params,
}: any) => {
  return (
    <FirstLetter>
      <Main params={params} />
    </FirstLetter>
  )
}

export default React.memo(App)
