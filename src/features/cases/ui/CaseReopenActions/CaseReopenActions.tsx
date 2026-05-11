'use client'

import Image from 'next/image'
import { useState } from 'react'
import { motion } from 'motion/react'

import { Button, PriceWithCurrency } from '@/shared/ui'

import classes from './CaseReopenActions.module.scss'

type CaseReopenActionsProps = {
  itemsSellPrice: number
  onCaseReopen: () => void
  onAllItemsSell: () => void
  onItemUpgrade: () => void
}

export const CaseReopenActions = ({
  itemsSellPrice,
  onCaseReopen,
  onAllItemsSell,
  onItemUpgrade
}: CaseReopenActionsProps) => {
  const [isItemsSold, setItemsSold] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, visibility: 'hidden', y: 100 }}
      animate={{
        opacity: 1,
        visibility: 'visible',
        y: 0
      }}
      transition={{
        duration: 0.5,
        ease: 'easeOut'
      }}
      className={classes.caseReopenActions}
    >
      <Button color='purple' onClick={onCaseReopen}>
        <Image src='/icons/reload.svg' width={26} height={26} alt='Перезагрузить' /> Попробовать ещё
        раз
      </Button>

      <Button
        loading={false}
        className={classes.sellBtn}
        disabled={isItemsSold}
        onClick={() => {
          onAllItemsSell()
          setItemsSold(true)
        }}
      >
        {!isItemsSold ? (
          <>
            Продать за <PriceWithCurrency>{itemsSellPrice}</PriceWithCurrency>
          </>
        ) : (
          'Продано'
        )}
      </Button>

      <Button color='cyan' onClick={onItemUpgrade}>
        <Image src='/icons/medal.svg' width={27} height={27} alt='Медаль' />
        Добавить в контракт
      </Button>
    </motion.div>
  )
}
