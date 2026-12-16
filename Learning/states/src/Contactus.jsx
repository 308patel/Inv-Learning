import React from 'react'
import { useForm } from 'react-hook-form'
import './Contactus.css'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'

const contactusSchema = yup.object({
    name: yup.string().required("Name is required").min(3, "Name must be at least 3 characters long").max(30, "Name is too long"),
    countrycode: yup.string().required("Country code is required").matches(/^\+?[0-9]+$/, "Invalid code"),
    mobile: yup.string().required("Mobile number is required").min(10, "Mobile number must be at least 10 characters long"),
    email: yup.string().required("Email is required").email("Invalid email address"),
})

function Contactus() {
    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: yupResolver(contactusSchema)
    });

    const onSubmit = (data) => {
        console.log("Contact form data:", data);
        reset();
    };

    return (
        <div className='contact-container'>
            <div className='contact-card'>
                <div className="contact-header">
                    <div className="contact-logo">⚡ ShopState</div>
                    <h1 className='contact-title'>Get in Touch</h1>
                    <p className='contact-subtitle'>Have questions? We'd love to hear from you.</p>
                </div>

                <form className='contact-form' onSubmit={handleSubmit(onSubmit)}>
                    <div className='input-group'>
                        <input
                            className='contact-input'
                            placeholder='Full Name'
                            {...register("name")}
                        />
                        {errors.name && <p className="error-message">{errors.name.message}</p>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '1rem' }}>
                        <div className='input-group'>
                            <input
                                className='contact-input'
                                placeholder='+1'
                                {...register('countrycode')}
                            />
                            {errors.countrycode && <p className="error-message">{errors.countrycode.message}</p>}
                        </div>

                        <div className='input-group'>
                            <input
                                className='contact-input'
                                placeholder='Mobile Number'
                                {...register('mobile')}
                            />
                            {errors.mobile && <p className="error-message">{errors.mobile.message}</p>}
                        </div>
                    </div>

                    <div className='input-group'>
                        <input
                            className='contact-input'
                            placeholder='Email Address'
                            {...register('email')}
                        />
                        {errors.email && <p className="error-message">{errors.email.message}</p>}
                    </div>

                    <button className='submit-button' type="submit">Send Message</button>
                </form>
            </div>
        </div>
    )
}

export default Contactus