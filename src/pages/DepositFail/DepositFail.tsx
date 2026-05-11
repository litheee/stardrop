import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/shared/ui'

import classes from './DepositFail.module.scss'

export const DepositFailPage = () => {
  return (
    <div className={classes.wrapper}>
      <Image src='/img/chest.png' width={525} height={325} quality={100} alt='Сундук' />

      <h1>
        Произошла ошибка <br /> пополнения баланса
      </h1>

      <Link href='/'>
        <Button boxShadow>На главную</Button>
      </Link>
    </div>
  )
}
