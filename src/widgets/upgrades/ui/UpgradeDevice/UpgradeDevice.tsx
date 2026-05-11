'use client'

import cn from 'classnames'
import { useRef } from 'react'

import { Button, SparksAnimated } from '@/shared/ui'
import { UfoItemHolder, UpgradeCentralInstallation } from '@/entities/upgrades'
import { SellItemButton } from '@/features/inventory'

import { useUpgrade } from '../../providers/Upgrade'
import { useAuth, useAuthModal, useShakingAnimation } from '@/shared/hooks'

import type { AnimationControls } from '../../hooks/useUpgradeAnimation'

import classes from './UpgradeDevice.module.scss'

type UpgradeState = 'default' | 'lose' | 'win'

type UpgradeDeviceProps = {
  animationControls: AnimationControls
}

export const UpgradeDevice = ({ animationControls }: UpgradeDeviceProps) => {
  const { isAuth } = useAuth()
  const { openAuthModal } = useAuthModal()

  const {
    upgradeState,
    userItem,
    upgradeItem,
    upgradeResult,
    upgradeInfo,
    isUpgradePending,
    upgrade
  } = useUpgrade()

  const userItemRef = useRef<HTMLDivElement>(null)
  const centralInstallationRef = useRef<HTMLDivElement>(null)
  const wantedItemRef = useRef<HTMLDivElement>(null)
  const { isAnimationInProcess, isExplosionVisible, isShaking, isGlowing, isSparksActive } =
    animationControls

  useShakingAnimation({
    elementsRef: [userItemRef, centralInstallationRef, wantedItemRef],
    enabled: isShaking
  })

  const getResultUfoColor = (state: UpgradeState) => {
    switch (state) {
      case 'default':
        return 'default'
      case 'lose':
        return 'red'
      case 'win':
        return 'green'
    }
  }

  return (
    <div className={classes.upgradeDevice}>
      <div ref={userItemRef} className={classes.itemLeft}>
        <UfoItemHolder
          direction='left'
          item={userItem}
          color={getResultUfoColor(upgradeState)}
          glowing={isGlowing}
        />
      </div>

      <div ref={centralInstallationRef} className={classes.main}>
        <UpgradeCentralInstallation
          state={isAnimationInProcess ? 'default' : upgradeState}
          explosion={isExplosionVisible}
          glowing={isGlowing}
        />

        <SparksAnimated active={isSparksActive} />

        <div className={classes.upgradeInfo}>
          <div className={classes.indicator}>
            <p>{upgradeInfo ? upgradeInfo.chance : '0.00'}%</p>
            <p>Шанс апгрейда</p>
          </div>

          <div className={classes.indicator}>
            <p>{upgradeInfo ? upgradeInfo.coefficient : '0.00'}x</p>
            <p>Коэффициент</p>
          </div>
        </div>

        <div className={cn(classes.action, classes.needAuth)}>
          {!isAnimationInProcess ? (
            isAuth ? (
              userItem && upgradeItem ? (
                <Button
                  boxShadow
                  loading={isUpgradePending}
                  className={classes.upgradeBtn}
                  onClick={upgrade}
                >
                  Апгрейд
                </Button>
              ) : null
            ) : (
              <>
                <p>Для апгрейда необходимо авторизоваться</p>

                <Button className={classes.authBtn} boxShadow onClick={openAuthModal}>
                  Войти
                </Button>
              </>
            )
          ) : null}
        </div>
      </div>

      <div ref={wantedItemRef} className={classes.itemRight}>
        <UfoItemHolder
          direction='right'
          item={upgradeItem}
          color={getResultUfoColor(upgradeState)}
          glowing={isGlowing}
          ItemSellSlot={
            upgradeResult?.items[0] && upgradeState === 'win' && !isAnimationInProcess ? (
              <SellItemButton
                className={classes.sellItemBtn}
                inventoryItemId={upgradeResult?.items[0].inventoryRecordId}
                sellPrice={upgradeResult?.items[0].item.sellPrice}
              />
            ) : null
          }
        />
      </div>
    </div>
  )
}
