"use client";

import React, { useState, useContext, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import Style from "./Model.module.css";
import images from "../../assets";
import { ChatAppContext } from "../../Context/ChatAppContext";

const Model = ({
  openBox,
  title,
  head,
  info,
  image,
  smallInfo,
  functionName,
  isLoading,
  isAddFriend = false,
}) => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [accountAddress, setAccountAddress] = useState("");
  const [success, setSuccess] = useState(false);

  const { error, setError, userName } = useContext(ChatAppContext);

  // Clear form when modal opens
  useEffect(() => {
    setName("");
    setAccountAddress("");
    setSuccess(false);
    if (setError) setError("");
  }, [setError]);

  // Auto-close modal when userName appears (account created)
  useEffect(() => {
    if (userName && !isLoading && !isAddFriend) {
      setSuccess(true);
      const timer = setTimeout(() => {
        handleClose();
        router.push("/");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [userName, isLoading, isAddFriend, router]);

  const handleSubmit = () => {
    if (isAddFriend) {
      if (!name.trim() || !accountAddress.trim()) {
        if (setError) setError("Please fill all fields");
        return;
      }
      functionName({ name, accountAddress });
    } else {
      if (!name.trim()) {
        if (setError) setError("Please enter your name");
        return;
      }
      functionName({ name });
    }
  };

  const handleClose = () => {
    setName("");
    setAccountAddress("");
    if (setError) setError("");
    openBox(false);
  };

  return (
    <div className={Style.Model}>
      <div className={Style.Model_box}>
        
        {/* LEFT IMAGE */}
        <div className={Style.Model_box_left}>
          {image && (
            <Image
              src={image}
              alt="hero"
              width={700}
              height={700}
              priority
            />
          )}
        </div>

        {/* RIGHT CONTENT */}
        <div className={Style.Model_box_right}>
          <h1>
            {title} <span>{head}</span>
          </h1>

          <p>{info}</p>
          <small>{smallInfo}</small>

          {error && <p className={Style.error}>{error}</p>}
          
          {success && (
            <div className={Style.success_message}>
              <p>✅ Account created successfully!</p>
              <p className={Style.userName_display}>Welcome, {userName}!</p>
              <p className={Style.redirect_message}>Redirecting to chat...</p>
            </div>
          )}

          {isLoading ? (
            <div className={Style.loader_container}>
              <div className={Style.spinner_large}></div>
              <p>Processing transaction...</p>
              <p className={Style.tx_hint}>Please wait for confirmation</p>
            </div>
          ) : (
            <div className={Style.Model_box_right_name}>
              
              {/* USERNAME */}
              <div className={Style.Model_box_right_name_info}>
                <Image src={images.username} alt="user" width={30} height={30} />
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading || success}
                />
              </div>

              {/* WALLET ADDRESS - Only for add friend */}
              {isAddFriend && (
                <div className={Style.Model_box_right_name_info}>
                  <Image src={images.account} alt="wallet" width={30} height={30} />
                  <input
                    type="text"
                    placeholder="Friend's wallet address (0x...)"
                    value={accountAddress}
                    onChange={(e) => setAccountAddress(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              )}

              {/* BUTTONS */}
              <div className={Style.Model_box_right_name_btn}>
                
                <button 
                  onClick={handleSubmit} 
                  disabled={isLoading || success}
                  className={success ? Style.success_btn : ""}
                >
                  <Image src={images.send} alt="send" width={30} height={30} />
                  {success ? "Success!" : (isAddFriend ? "Add Friend" : "Create Account")}
                </button>

                <button onClick={handleClose} disabled={isLoading}>
                  <Image src={images.close} alt="close" width={30} height={30} />
                  Cancel
                </button>

              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Model;