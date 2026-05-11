'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

import { useUser } from '@/shared/hooks'
import { createUpgrade, getUpgradeInfo as getUpgradeInfoAPI } from '../api/upgrades'

import type { UpgradeLootItem } from '@/entities/upgrades'
import type { UpgradeInfo, UpgradeResult } from '../api/upgrades.types'

type UpgradeState = 'default' | 'lose' | 'win'

type UpgradeContextProps = {
  userItem: UpgradeLootItem | null
  upgradeItem: UpgradeLootItem | null
  upgradeState: UpgradeState
  isUpgradePending: boolean
  upgradeResult?: UpgradeResult | null
  upgradeInfo?: UpgradeInfo
  upgrade: () => void
  setUserItem: (userItem: UpgradeLootItem) => void
  setUpgradeItem: (upgrade: UpgradeLootItem) => void
}

export const UpgradeContext = createContext({} as UpgradeContextProps)

export const useUpgrade = () => useContext(UpgradeContext)

export const UpgradeProvider = ({
  children,
  onUpgradeSuccess
}: {
  children: React.ReactNode
  onUpgradeSuccess: () => void
}) => {
  const queryClient = useQueryClient()
  const { user } = useUser()

  const [upgradeState, setUpgradeState] = useState<UpgradeState>('default')
  const [userItem, setUserItem] = useState<UpgradeLootItem | null>(null)
  const [upgradeItem, setUpgradeItem] = useState<UpgradeLootItem | null>(null)

  const {
    data: upgradeResult,
    mutate: upgrade,
    isPending: isUpgradePending
  } = useMutation({
    mutationFn: createUpgrade,
    onSuccess: (data) => {
      if (!data) return

      // update upgrades history & inventory items
      queryClient.invalidateQueries({
        queryKey: ['me']
      })

      const upgradeResultItemId = data.items[0].item.id
      const isUpgradeItemsIdsMatch = upgradeResultItemId === upgradeItem?.itemId

      setUpgradeState(isUpgradeItemsIdsMatch ? 'win' : 'lose')

      onUpgradeSuccess()
      // startAnimation()
    }
  })

  const {
    data: upgradeInfo,
    mutate: getUpgradeInfo,
    reset: resetUpgradeInfo
  } = useMutation({
    mutationFn: getUpgradeInfoAPI
  })

  useEffect(() => {
    if (!userItem || !upgradeItem) return

    setUpgradeState('default')

    const lowerMinItemPrice = handleMinItemPrice(userItem)
    const isDowngrade = forbidDowngrade(userItem, upgradeItem)

    if (!isDowngrade && !lowerMinItemPrice) {
      getUpgradeInfo({
        userItemId: userItem.itemId,
        attemptedItemId: upgradeItem.itemId
      })
    } else {
      resetUpgradeInfo()
    }
  }, [userItem, upgradeItem])

  function forbidDowngrade(userItem: UpgradeLootItem, upgradeItem: UpgradeLootItem) {
    if (userItem.sellPrice >= upgradeItem.sellPrice) {
      toast.error(
        <div>
          <h4>Ошибка!</h4>
          <p>Выберите предмет по стоимости дороже чем ваш</p>
        </div>
      )

      setUpgradeItem(null)

      return true
    }

    return false
  }

  function handleMinItemPrice(userItem: UpgradeLootItem) {
    const MIN_ITEM_VALUE = 20

    if (userItem.sellPrice < MIN_ITEM_VALUE) {
      toast.error(
        <div>
          <h4>Ошибка!</h4>
          <p>
            Минимальная стоимость предмета {MIN_ITEM_VALUE}. Текущая стоимость: {userItem.sellPrice}
            . Выберите более дорогой предмет из инвентаря
          </p>
        </div>
      )

      setUserItem(null)

      return true
    }

    return false
  }

  const handleUpgrade = () => {
    if (!user || !userItem?.inventoryId || !upgradeItem) return

    setUpgradeState('default')

    upgrade({
      userId: user.id,
      inventoryItemId: userItem.inventoryId,
      attemptedItemId: upgradeItem.itemId
    })
  }

  return (
    <UpgradeContext.Provider
      value={{
        userItem,
        upgradeItem,
        upgradeState,
        upgradeResult,
        upgradeInfo,
        isUpgradePending,
        upgrade: handleUpgrade,
        setUserItem,
        setUpgradeItem
      }}
    >
      {children}
    </UpgradeContext.Provider>
  )
}
