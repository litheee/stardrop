import Image from 'next/image'

import classes from './ContractPrize.module.scss'

type ContractPrizeProps = {
  prizeImg: string
}

export const ContractPrize = ({ prizeImg }: ContractPrizeProps) => {
  return (
    <div className={classes.contractPrize}>
      <Image
        className={classes.prizeImg}
        src={prizeImg}
        width={253}
        height={253}
        quality={100}
        alt='Приз'
      />

      <Image
        className={classes.explosion}
        src='/img/contracts/explosion.gif'
        width={1256}
        height={1256}
        quality={100}
        alt='взрыв'
      />
    </div>
  )
}
