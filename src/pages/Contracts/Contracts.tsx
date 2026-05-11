'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useSearchParams } from 'next/navigation'

import { PageActions } from '@/shared/ui'
import { ContractItemsFillPanel, useContractAnimation } from '@/entities/contracts'
import { ContractResult, ItemsForContractList } from '@/widgets/contracts'
import { createContract, getContractItemApproximateValue } from '@/features/contracts'

import { useAuth, useShakingAnimation, useUser } from '@/shared/hooks'

import classes from './Contracts.module.scss'

type ItemIds = {
  itemId: string
  inventoryItemId: string
}

export const ContractsPage = () => {
  const MIN_ITEMS_NUMBER_IN_CONTRACT = 3
  const MAX_ITEMS_NUMBER_IN_CONTRACT = 10

  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const { user } = useUser()
  const { isAuth } = useAuth()
  const [itemsIdsInContract, setItemsIdsInContract] = useState<ItemIds[]>([])
  const [isContractFinished, setContractFinished] = useState(false)

  const linkBackRef = useRef<HTMLButtonElement>(null)
  const soundBtnRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const fillPanelRef = useRef<HTMLDivElement>(null)
  const itemsForContractRef = useRef<HTMLDivElement>(null)

  const { isAnimationInProcess, isSparksActive, startAnimation } = useContractAnimation()
  const itemsNumberLowerThanRequired = itemsIdsInContract.length < MIN_ITEMS_NUMBER_IN_CONTRACT

  useShakingAnimation({
    elementsRef: [linkBackRef, soundBtnRef, headingRef, fillPanelRef, itemsForContractRef],
    enabled: isAnimationInProcess
  })

  const {
    data: prizeItem,
    mutate: makeContract,
    isPending: isContractInProcess
  } = useMutation({
    mutationFn: createContract,
    onSuccess: async () => {
      startAnimation()
    }
  })

  const {
    data: itemValues,
    mutate: getItemValues,
    reset: resetItemValues
  } = useMutation({
    mutationFn: getContractItemApproximateValue
  })

  useEffect(() => {
    if (!isAnimationInProcess && prizeItem) {
      setContractFinished(true)
      setItemsIdsInContract([])
      queryClient.invalidateQueries({
        queryKey: ['me']
      })
    }
  }, [prizeItem, isAnimationInProcess])

  useEffect(() => {
    if (itemsNumberLowerThanRequired) {
      resetItemValues()
      return
    }

    getItemValues(itemsIdsInContract.map(({ itemId }) => itemId))
  }, [itemsIdsInContract])

  // set items to contract from search params
  useEffect(() => {
    if (!searchParams || !user) return

    const lootItemsInventoryIds = searchParams.get('items')

    if (lootItemsInventoryIds) {
      const lootItemsIds = lootItemsInventoryIds
        .split(',')
        .map((inventoryId) => {
          const lootItem = user.userInventory.availableInventoryItems.find(
            ({ userinventoryid }) => inventoryId === userinventoryid
          )

          if (!lootItem) return

          return {
            inventoryItemId: inventoryId,
            itemId: lootItem.itemId
          }
        })
        .filter((itemIds): itemIds is ItemIds => Boolean(itemIds))

      setItemsIdsInContract(lootItemsIds)
    }
  }, [searchParams, user])

  const handleContactSubmit = () => {
    if (!user) return

    if (itemsNumberLowerThanRequired) {
      toast.error(
        `Добавьте предметы в контракт. Минимальное количество ${MIN_ITEMS_NUMBER_IN_CONTRACT}`
      )

      return
    }

    makeContract({
      inventoryItemsIds: itemsIdsInContract.map(({ inventoryItemId }) => inventoryItemId),
      userId: user.id
    })
  }

  return (
    <>
      <PageActions linkBackRef={linkBackRef} soundBtnRef={soundBtnRef} />

      <div className={classes.contractsPage}>
        <div className={classes.wrapper}>
          {!isContractFinished ? <h1 ref={headingRef}>Контракты</h1> : null}

          {!isContractFinished ? (
            <>
              <div ref={fillPanelRef} className={classes.fillPanel}>
                <ContractItemsFillPanel
                  itemValueStart={itemValues?.minValue}
                  itemValueEnd={itemValues?.maxValue}
                  isContractInProcess={isContractInProcess}
                  itemsInContractNumber={itemsIdsInContract.length}
                  isSparksActive={isSparksActive}
                  glowing={isAnimationInProcess}
                  onContractSubmit={handleContactSubmit}
                />
              </div>

              {isAuth ? (
                <div ref={itemsForContractRef} className={classes.itemsForContract}>
                  <div className={classes.label}>
                    <p>Доступные для контрактов предметы</p>
                  </div>

                  <div className={classes.itemsList}>
                    <ItemsForContractList
                      itemsIdsInContact={itemsIdsInContract}
                      onItemIdAddToContract={(itemIds) => {
                        if (isAnimationInProcess || isContractInProcess) return

                        if (itemsIdsInContract.length < MAX_ITEMS_NUMBER_IN_CONTRACT) {
                          setItemsIdsInContract([...itemsIdsInContract, itemIds])
                        }
                      }}
                      onItemIdRemoveFromContract={(itemIds) => {
                        if (isAnimationInProcess || isContractInProcess) return

                        setItemsIdsInContract(
                          itemsIdsInContract.filter(
                            ({ inventoryItemId, itemId }) =>
                              itemId !== itemIds.itemId && inventoryItemId !== itemIds.itemId
                          )
                        )
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {isContractFinished && prizeItem ? (
            <ContractResult
              prizeItem={prizeItem}
              onContractRestart={() => {
                setContractFinished(false)
                setItemsIdsInContract([])
              }}
              onItemAddToContract={(itemIds) => {
                setItemsIdsInContract([itemIds])
              }}
            />
          ) : null}
        </div>
      </div>
    </>
  )
}
