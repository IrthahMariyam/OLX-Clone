import { Modal, ModalBody } from "flowbite-react";
import { useState } from "react";
import Input from "../Input/Input";
import { UserAuth } from "../Context/Auth";
import { addDoc, collection } from "firebase/firestore";
import { fetchFromFirestore, fireStore } from "../Firebase/Firebase";
import fileUpload from "../../assets/fileUpload.svg";
import loading from "../../assets/loading.gif";
import close from "../../assets/close.svg";

const Sell = (props) => {
  const { toggleModalSell, status, setItems } = props;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  const auth = UserAuth();

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validImageTypes = ["image/jpeg", "image/png", "image/svg+xml", "image/jpg"];
    if (!validImageTypes.includes(file.type)) {
      alert("Only image files (JPEG, PNG, SVG, JPG) are allowed");
      return;
    }

    setImage(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!auth?.user) {
      alert("Please login to continue");
      return;
    }

    setSubmitting(true);

    const readImageAsDataUrl = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const imageUrl = reader.result;
          localStorage.setItem(`image_${file.name}`, imageUrl);
          resolve(imageUrl);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    

    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const trimmedPrice = price.trim();
    const trimmedDescription = description.trim();
    const priceValue = parseFloat(trimmedPrice);
    if (!trimmedTitle) {
      alert("Title is required and cannot be empty");
      setSubmitting(false);
      return;
    }

    if (!trimmedCategory) {
      alert("Please select or enter a category");
      setSubmitting(false);
      return;
    }

    const invalidTitlePattern = /[^a-zA-Z0-9\s]/; 

      if (invalidTitlePattern.test(trimmedTitle)) {
        alert("Title should not contain special characters (like *, @, #, etc.)");
        setSubmitting(false);
        return;
      }
      
    if (isNaN(priceValue) || priceValue <= 0) {
      alert("Price must be a valid number greater than 0");
      setSubmitting(false);
      return;
    }

    if (!trimmedDescription || trimmedDescription.length < 10) {
      alert("Description should be at least 10 characters long");
      setSubmitting(false);
      return;
    }

    if (!image) {
      alert("Please upload an image file");
      setSubmitting(false);
      return;
    }

    let imageUrl = "";
    try {
      imageUrl = await readImageAsDataUrl(image);
    } catch (error) {
      console.log(error);
      alert("Failed to read image");
      setSubmitting(false);
      return;
    }

    try {
      await addDoc(collection(fireStore, "products"), {
        title: trimmedTitle,
        category: trimmedCategory,
        price: priceValue,
        description: trimmedDescription,
        imageUrl,
        userId: auth.user.uid,
        userName: auth.user.displayName || "Anonymous",
        createAt: new Date().toDateString(),
      });

      setTitle("");
      setCategory("");
      setPrice("");
      setDescription("");
      setImage(null);
      const datas = await fetchFromFirestore();
      setItems(datas);
      toggleModalSell();
    } catch (error) {
      console.log(error);
      alert("failed to add items to the firestore");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Modal
        theme={{
          content: {
            base: "relative w-full p-4 md:h-auto",
            inner:
              "relative flex max-h-[90dvh] flex-col rounded-lg bg-white shadow dark:bg-gray-700",
          },
        }}
        onClick={toggleModalSell}
        show={status}
        className="bg-black"
        position={"center"}
        size="md"
        popup={true}
      >
        <ModalBody
          className="bg-white h-96 p-0 rounded-md"
          onClick={(event) => event.stopPropagation()}
        >
          <img
            onClick={() => {
              toggleModalSell();
              setImage(null);
            }}
            className="w-6 absolute z-10 top-6 right-8 cursor-pointer"
            src={close}
            alt="Close modal"
          />

          <div className="p-6 pl-8 pr-8 pb-8">
            <p className="font-bold text-lg mb-3">Sell Item</p>

            <form onSubmit={handleSubmit}>
              <Input setInput={setTitle} placeholder="Title" />
              <Input setInput={setCategory} placeholder="category" />
              <Input setInput={setPrice} placeholder="Price" type="number"/>
              <Input setInput={setDescription} placeholder="Description" />

              <div className="pt-2 w-full relative">
                {image ? (
                  <div className="relative h-40 sm:h-60 w-full flex justify-center border-2 border-black border-solid rounded-md overflow-hidden">
                    <img
                      className="object-contain"
                      src={URL.createObjectURL(image)}
                      alt=""
                    />
                  </div>
                ) : (
                  <div className="relative h-40 sm:h-60 w-full border-2 border-black border-solid rounded-md">
                    <input
                      onChange={handleImageUpload}
                      type="file"
                      className="absolute inset-10 h-full w-full opacity-0 cursor-pointer z-30"
                     
                    />

                    <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col items-center">
                      <img className="w-12" src={fileUpload} alt="Upload icon" />
                      <p className="text-center text-sm pt-2">
                        Click to upload images
                      </p>
                      <p className="text-center text-sm pt-2">SVG, PNG, JPG</p>
                    </div>
                  </div>
                )}
              </div>

              {submitting ? (
                <div className="w-full flex h-14 justify-center pt-4 pb-2">
                  <img className="w-32 object-cover" src={loading} alt="Loading animation" />
                </div>
              ) : (
                <div className="w-full pt-2">
                  <button
                    className="w-full p-3 rounded-lg text-white"
                    style={{ backgroundColor: "#002f34" }}
                  >
                    {" "}
                    Sell Item{" "}
                  </button>
                </div>
              )}
            </form>
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
};

export default Sell;
