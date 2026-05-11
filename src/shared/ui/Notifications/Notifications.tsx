import Image from 'next/image'
import { ToastContainer } from 'react-toastify'

import 'react-toastify/dist/ReactToastify.css'
import './Notifications.scss'

export const Notifications = () => {
  return (
    <ToastContainer
      position='bottom-right'
      icon={
        <Image
          src='/icons/exclamation-mark.svg'
          width={33}
          height={33}
          alt='восклицательный знак'
        />
      }
      closeButton={false}
    />
  )
}
