import Image from 'next/image'
import cn from 'classnames'

import { LootItem, LootRarity } from '@/entities/loot'
import { PriceWithCurrency } from '@/shared/ui'

import classes from './CaseLootList.module.scss'

type Loot = {
  id: string
  name: string
  rarity: LootRarity
  isVisible: boolean
  game: string
  image: string
  sellPrice: number
}

type CaseLootListProps = {
  loot: Loot[]
}

export const CaseLootList = ({ loot }: CaseLootListProps) => {
  const sortByRarirty = (items: Loot[]) => {
    const rarityOrder = [
      LootRarity.LEGENDARY,
      LootRarity.MYTHICAL,
      LootRarity.EPIC,
      LootRarity.SUPER_RARE,
      LootRarity.RARE,
      LootRarity.COMMON
    ]

    return items.sort((a, b) => rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity))
  }

  const getRarityLabel = (rarity: LootRarity) => {
    switch (rarity) {
      case LootRarity.LEGENDARY:
        return 'Легендарный'
      case LootRarity.MYTHICAL:
        return 'Мифический'
      case LootRarity.EPIC:
        return 'Эпический'
      case LootRarity.SUPER_RARE:
        return 'Сверхредкий'
      case LootRarity.RARE:
        return 'Редкий'
      case LootRarity.COMMON:
        return 'Обычный'
    }
  }

  return (
    <ul className={classes.caseLootList}>
      {sortByRarirty(loot.filter(({ isVisible }) => isVisible)).map(
        ({ id, name, rarity, image, sellPrice }) => {
          return (
            <li key={id}>
              <div
                className={cn(classes.topLine, {
                  [classes.gray]: rarity === LootRarity.COMMON,
                  [classes.green]: rarity === LootRarity.RARE,
                  [classes.blue]: rarity === LootRarity.SUPER_RARE,
                  [classes.purple]: rarity === LootRarity.EPIC,
                  [classes.red]: rarity === LootRarity.MYTHICAL,
                  [classes.yellow]: rarity === LootRarity.LEGENDARY
                })}
              />

              <LootItem className={classes.lootItem} image={image} name={name} rarity={rarity} />

              <div className={classes.lootItemDetails}>
                <p>{getRarityLabel(rarity)}</p>

                <PriceWithCurrency>
                  {new Intl.NumberFormat('de-DE').format(sellPrice)}
                </PriceWithCurrency>
              </div>

              <Image
                className={classes.logo}
                src='/icons/logo-circle.svg'
                width={100}
                height={100}
                alt='Логотип'
              />
            </li>
          )
        }
      )}
    </ul>
  )
}
