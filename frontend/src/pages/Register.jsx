import { useState, useEffect, useRef } from "react";
import {FaEye , FaEyeSlash} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import "../styles/auth.css"


function Register() {

        const [name, setName] = useState("");
        const [phone, setPhone] = useState("");
        const [email, setEmail] = useState("");
        const [password, setPassword] = useState("");
        const [confirmPassword , setConfirmPassword] = useState("");
        const [showPassword, setShowPassword] = useState(false);
        const [showConfirmPassword, setShowConfirmPassword] = useState(false);
        const [step, setStep] = useState("register");
        const [code, setCode] = useState("");
        const [verificationMessage, setVerificationMessage] = useState("");
        const [loading, setLoading] = useState(false);
        const [timeLeft, setTimeLeft] = useState(0);
        const inputRefs = useRef([]);

        const navigate = useNavigate();
        const isEmailValid = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);

        const isPhoneValid = /^\d{8}$/.test(phone);

        const isFormValid =
        name.trim() !== "" &&
        phone.trim() !== "" &&
        isEmailValid &&
        password.trim() !== "" &&
        confirmPassword.trim() !== "" &&
        password === confirmPassword;

        const handleRegister = async () => {
            try {


            if (!name.trim()) {

                alert("Нэр оруулна уу");

                return;
            }

            if (!isPhoneValid) {

                alert("Утасны дугаар буруу байна");

                return;
            }

            if (!isEmailValid) {

                alert("Имэйл хаяг буруу байна");

                return;
            }

            if (password !== confirmPassword) {

                alert("Нууц үг таарахгүй байна");

                return;
                }


            if(!isFormValid) {

                alert("Бүх талбарыг зөв бөглөнө үү")

                return;
            }


        const response = await fetch("http://localhost:8080/api/customers/register",{
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        phone,
                        email,
                        password
                    })
                }
            );   

            if (response.ok) {
                setStep("verify");
                setCode("");
                setVerificationMessage("Баталгаажуулах код таны имэйл рүү илгээгдлээ.");
                setTimeLeft(60);
                return;
            } else {
                const error = await response.text();

                if (error.includes("Please verify your email first")) {
                    setStep("verify");
                    setCode("");
                    setVerificationMessage("Өмнө бүртгүүлсэн байна. Кодоо оруулна уу.");
                    setTimeLeft(0);
                    return;
                }

                if (error.includes("Email already registered")) {
                    alert("Энэ имэйл хаяг аль хэдийн бүртгэлтэй байна.");
                    return;
                }

                alert("Бүртгүүлэхэд алдаа гарлаа.");
                console.error(error);
            }
        }catch (error) {
            console.error("Registration error:", error);
            alert("Сервертэй холбогдоход алдаа гарлаа.");
        }

};



        const handleVerify = async () => {
            if (!/^\d{6}$/.test(code)) {
                setVerificationMessage("6 оронтой код оруулна уу.");
                return;
            }

            if (loading) return;

            setLoading(true);

            try {
                const response = await fetch(
                    "http://localhost:8080/api/customers/verify",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email,
                            code
                        })
                    }
                );

                if (!response.ok) {
                    setVerificationMessage("Баталгаажуулах код буруу байна.");
                    return;
                }

                setVerificationMessage("Имэйл амжилттай баталгаажлаа.");
                navigate("/login", { replace: true });

            } catch (error) {
                console.error(error);
                setVerificationMessage("Сервертэй холбогдоход алдаа гарлаа.");
            } finally {
                setLoading(false);
            }
        };

        const handleResend = async () => {
            if (loading || timeLeft > 0) return;

            setLoading(true);

            try {
                const response = await fetch(
                    "http://localhost:8080/api/customers/resend-code",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ email })
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to resend code");
                }

                setCode("");
                setTimeLeft(60);
                setVerificationMessage("Шинэ код илгээгдлээ.");

            } catch (error) {
                console.error(error);
                setVerificationMessage("Код илгээхэд алдаа гарлаа.");
            } finally {
                setLoading(false);
            }
        };

        useEffect(() => {
            if (step !== "verify" || timeLeft <= 0) return;

            const timer = setTimeout(() => {
                setTimeLeft(prev => Math.max(prev - 1, 0));
            }, 1000);

            return () => clearTimeout(timer);
        }, [step, timeLeft]);
     
        return (
            <div className="auth-container">
                {step === "register" ? (
                <form className="auth-card" onSubmit={(e) => {e.preventDefault(); handleRegister();}}>

                  
                    <div className="auth-title">
                        <h1>Бүртгүүлэх</h1>
                    </div>
                    
                    <div className="auth-group"> 
                        <label>
                            Нэр
                        </label>
                        <input type="text" placeholder="Нэр" value={name}
                        onChange={(e) => setName(e.target.value)}/>
                    </div>
                    
                    <div className="auth-group">
                        <label>
                            Утасны дугаар
                        </label>
                        <input type="text" placeholder="Утас" value={phone}
                            onChange={(e) => setPhone(e.target.value)}/>

                        { phone && !isPhoneValid && ( 
                            <p className="error-text">
                                8 оронтой тоо байх ёстой.
                            </p>)
                        }
                    
                    </div>
                    

                    <div className="auth-group">
                        <label>
                            И-Мэйл хаяг
                        </label>
                        <input type="email" placeholder="И-мэйл" value={email}
                        onChange={(e) => setEmail(e.target.value)} />
                    {
                        email && !isEmailValid && (
                            <p className="error-text">
                                Имэйл хаяг буруу байна
                            </p>)
                    }
                    </div>
                    
                    <div className="auth-group"> 

                        <label>
                            Нууц үг
                        </label>

                        <div className="password-wrapper">

                        <input type={showPassword ? "text" : "password"} value={password}
                            placeholder="Нууц үг" onChange={(e) => setPassword(e.target.value)}/>

                        <button type="button" className="eye-btn" tabIndex={-1}
                            onClick={() => setShowPassword(!showPassword)}>
                            { showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>

                    </div>
                </div>

                    <div className="auth-group">
                        <label>
                            Нууц үг давтах
                        </label>

                        <div className="password-wrapper">
                        <input type={ showConfirmPassword ? "text" : "password" } value={confirmPassword}
                            placeholder="Нууц үг давтах" onChange={(e) => setConfirmPassword(e.target.value)}/>

                        <button type="button" className="eye-btn" tabIndex={-1}onClick={() =>setShowConfirmPassword(
                                    !showConfirmPassword)}>
                            {
                                showConfirmPassword ? <FaEyeSlash /> : <FaEye />
                            }
                        </button>

                    </div>

                        { confirmPassword && password !== confirmPassword && (
                                <p className="error-text">
                                    Нууц үг таарахгүй байнаs
                                </p>
                            )
                        }

                    </div>
                    
                    <div>
                        <button type= "submit" className="auth-btn">
                            Бүртгүүлэх
                        </button>

                    </div>
                        <div className="auth-footer">

                            <p>
                                Хэрэв та бүртгэлтэй бол{" "}
                                <Link to="/login" style={{textDecoration: 'underline'}}>
                                    Нэвтрэх.
                                </Link>
                            </p>

                            <Link  style={{textDecoration: 'underline'}} className="auth-getBack" to="/">
                                Нүүр хуудас руу буцах
                            </Link>

                        </div>
                    
                    </form>

                            ) : (
                    <div className="auth-card register-verify-card">
                        <h1>Имэйл баталгаажуулах</h1>

                       <p className="verify-description">
                        <strong>{email}</strong> хаяг руу илгээсэн
                        6 оронтой баталгаажуулах кодыг оруулна уу.
                    </p>

                        
                    <div className="verify-code">
                        {Array.from({ length: 6 }, (_, index) => (
                            <input key={index} ref={(el) => (inputRefs.current[index] = el)}
                                className="code-input" type="text" inputMode="numeric" maxLength={1}
                                value={code[index] || ""}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, "");
                                    const digits = code.padEnd(6, " ").split("");

                                    digits[index] = value;
                                    setCode(digits.join("").trimEnd());

                                    if (value && index < 5) {
                                        inputRefs.current[index + 1]?.focus();
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Backspace" && !code[index] && index > 0) {
                                        inputRefs.current[index - 1]?.focus();
                                    }
                                }}
                                onPaste={(e) => {
                                    e.preventDefault();

                                    const pasted = e.clipboardData
                                        .getData("text")
                                        .replace(/\D/g, "")
                                        .slice(0, 6);

                                    setCode(pasted);
                                    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
                                }}
                            />
                        ))}
                    </div>


                        <button type="button" className="auth-btn"
                            onClick={handleVerify} disabled={loading || code.length !== 6}>
                            {loading ? "Шалгаж байна..." : "Баталгаажуулах"}
                        </button>

                       <p className="verify-message"> {verificationMessage}</p>

                        <p className="verify-timer">
                            {timeLeft > 0 ? `Дахин код илгээх: ${timeLeft} сек` : "Код ирээгүй юу?"}
                        </p>

                        <button type="button" className="resend-btn" onClick={handleResend} disabled={loading || timeLeft > 0}>
                            Дахин код илгээх
                        </button>
                    </div>
                )}

            </div>
        );
    }


export default Register;