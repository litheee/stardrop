'use client'

import { FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import Image from 'next/image'
import Link from 'next/link'

import { Button, Switch, TextField } from '@/shared/ui'

import classes from './PaymentForm.module.scss'

const schema = z.object({
  email: z
    .string()
    .min(1, { message: 'Введите email' })
    .email({ message: 'Неправильный формат email ' }),
  amount: z.string().min(1, { message: 'Введите сумму пополнения' }),
  agreement: z.boolean().refine((val) => val === true, {
    message: 'Примите условия соглашения'
  })
})

type FormSchema = z.infer<typeof schema>

type PaymentFormProps = {
  isLoading: boolean
  onPaymentSubmit: ({ email, amount }: { email: string; amount: number }) => void
}

export const PaymentForm = ({ isLoading, onPaymentSubmit }: PaymentFormProps) => {
  const useFormProps = useForm<FormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      agreement: true
    }
  })
  const {
    handleSubmit,
    formState: { errors }
  } = useFormProps
  const errorsMessages = Object.values(errors).map(({ message }) => message)

  const onFormSubmit = ({ email, amount }: FormSchema) => {
    onPaymentSubmit({ email, amount: parseFloat(amount) })
  }

  return (
    <FormProvider {...useFormProps}>
      <form className={classes.paymentForm} onSubmit={handleSubmit(onFormSubmit)}>
        <div className={classes.formBox}>
          <TextField className={classes.textField} type='email' name='email' placeholder='E-mail' />

          <TextField
            className={classes.textField}
            type='number'
            name='amount'
            placeholder='Сумма пополнения'
            endAdornment={
              <div className={classes.endAdornment}>
                <Image src='/icons/coins.svg' width={20} height={20} alt='Монеты' />
              </div>
            }
          />

          <label className={classes.agreement}>
            <Switch className={classes.agreementSwitch} name='agreement' />{' '}
            <p>
              Я принимаю условия <Link href='/user-agreement'>пользовательского соглашения</Link>
            </p>
          </label>
        </div>

        <Button
          loading={isLoading}
          className={classes.paymentBtn}
          type='submit'
          fullWidth
          color='purple'
          borderRadius='medium'
        >
          Перейти к оплате ›
        </Button>

        {errorsMessages.length ? <p className={classes.error}>{errorsMessages[0]}</p> : null}
      </form>
    </FormProvider>
  )
}
