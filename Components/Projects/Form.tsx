"use client";

import { useEffect, useState } from "react";
import MultiSelect from "../Input/MultiSelect";
import TextInput from "../Input/Text";
import Button from "../Button/Button";
import MainImageInput from "../Input/MainImageInput";
import GalleryImageInput from "../Input/GalleryInput";
import toast from "react-hot-toast";

import {
  DeleteProject,
  EditProject,
  GetProjectById,
  NewProject,
} from "@/Actions/Projects";

import { useRouter } from "next/navigation";
import { urlToFile } from "@/Helper/URL";

type MainImage = {
  file: File | null;
  preview: string | null;
};

export type GalleryImage = {
  file: File | null;
  preview: string | null;
};

const getImageUrl = (url: string) => {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `${process.env.NEXT_PUBLIC_API_SERVER_URL}${url}`;
};

const parseStoredJSON = (value: any): any => {
  let result = value;

  for (let i = 0; i < 2; i++) {
    if (typeof result !== "string") break;

    try {
      result = JSON.parse(result);
    } catch {
      break;
    }
  }

  return result;
};

export default function ProjectForm({
  edit,
  id,
}: {
  edit?: boolean;
  id?: string;
}) {
  const [abilities, setAbilities] = useState<string[]>([]);

  const [thumbnail, setThumbnail] = useState<MainImage>({
    file: null,
    preview: null,
  });

  const [images, setImages] = useState<GalleryImage[]>([]);

  const [projectName, setProjectName] = useState("");
  const [sort, setSort] = useState("");
  const [shortExplain, setShortExplain] = useState("");
  const [sourceLink, setSourceLink] = useState("");
  const [address, setAddress] = useState("");
  const [explain, setExplain] = useState("");

  const [loading, setLoading] = useState(false);

  const router = useRouter();

  // دریافت اطلاعات پروژه
  useEffect(() => {
    const request = async () => {
      if (!id || !edit) return;

      try {
        const res = await GetProjectById(id);

        if (!res.success) {
          toast.error(res.message || "دریافت اطلاعات پروژه ناموفق بود");
          return;
        }

        const project = res.data;

        setProjectName(project.name ?? "");
        setSort(project.sort ?? "");
        setShortExplain(project.short_description ?? "");
        setSourceLink(project.sourceLink ?? "");
        setAddress(project.address ?? "");
        setExplain(project.description ?? "");

        const parsedAbilities = parseStoredJSON(project.abilities);
        setAbilities(
          Array.isArray(parsedAbilities) ? parsedAbilities : [],
        );

        // تصویر اصلی
        if (project.thumbnail) {
          const thumbnailUrl = getImageUrl(project.thumbnail);

          const thumbnailFile = await urlToFile(thumbnailUrl);

          setThumbnail({
            file: thumbnailFile,
            preview: thumbnailUrl,
          });
        }

        // تصاویر گالری
        const parsedImages = parseStoredJSON(project.images);

        if (Array.isArray(parsedImages)) {
          const imagesWithFiles = await Promise.all(
            parsedImages.map(async (image: string) => {
              const imageUrl = getImageUrl(image);
              const file = await urlToFile(imageUrl);

              return {
                file,
                preview: imageUrl,
              };
            }),
          );

          setImages(imagesWithFiles);
        }
      } catch (error) {
        console.error(error);
        toast.error("خطا در دریافت اطلاعات پروژه");
      }
    };

    request();
  }, [edit, id]);

  // ایجاد یا ویرایش پروژه
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !projectName.trim() ||
      !sort.trim() ||
      !shortExplain.trim() ||
      !sourceLink.trim() ||
      !explain.trim() ||
      abilities.length === 0 ||
      !thumbnail.preview ||
      images.length === 0
    ) {
      toast.error("بخش‌های خواسته شده الزامی هستند!");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("projectName", projectName);
      formData.append("sort", sort);
      formData.append("shortExplain", shortExplain);
      formData.append("sourceLink", sourceLink);
      formData.append("address", address);
      formData.append("explain", explain);
      formData.append("abilities", JSON.stringify(abilities));

      if (thumbnail.file) {
        formData.append("thumbnail", thumbnail.file);
      }

      images.forEach((image) => {
        if (image.file) {
          formData.append("images", image.file);
        }
      });

      if (edit && id) {
        formData.append("id", id);
      }

      const res = edit
        ? await EditProject(formData)
        : await NewProject(formData);

      if (res?.success) {
        res.message && toast.success(res.message);

        setTimeout(() => {
          router.push("/projects");
        }, 1500);
      } else {
        toast.error(res?.message || "عملیات ناموفق بود");
      }
    } catch (error) {
      console.error(error);
      toast.error("خطا در ارسال اطلاعات پروژه");
    } finally {
      setLoading(false);
    }
  };

  // حذف پروژه
  const handleDelete = async () => {
    if (!id) return;

    try {
      const res = await DeleteProject(id);

      if (res.success) {
        res.message && toast.success(res.message);

        setTimeout(() => {
          router.push("/projects");
        }, 1500);
      } else {
        toast.error(res.message || "حذف پروژه ناموفق بود");
      }
    } catch (error) {
      console.error(error);
      toast.error("خطا در حذف پروژه");
    }
  };

  return (
    <form
      className="grid w-full grid-cols-1 gap-2 space-y-2 md:grid-cols-2"
      onSubmit={handleCreate}
    >
      <div className="flex w-full flex-col gap-2">
        <label htmlFor="projectName" className="text-[14px] text-(--muted)">
          نام پروژه
        </label>

        <TextInput
          name="projectName"
          id="projectName"
          defaultValue={projectName}
          onChange={(e) => setProjectName(e.target.value)}
        />
      </div>

      <div className="flex w-full flex-col gap-2">
        <label htmlFor="sort" className="text-[14px] text-(--muted)">
          دسته‌بندی
        </label>

        <TextInput
          name="sort"
          id="sort"
          defaultValue={sort}
          onChange={(e) => setSort(e.target.value)}
        />
      </div>

      <div className="flex w-full flex-col gap-2">
        <label htmlFor="shortExplain" className="text-[14px] text-(--muted)">
          توضیح مختصر
        </label>

        <TextInput
          name="shortExplain"
          id="shortExplain"
          defaultValue={shortExplain}
          onChange={(e) => setShortExplain(e.target.value)}
        />
      </div>

      <div className="flex w-full flex-col gap-2">
        <label htmlFor="sourceLink" className="text-[14px] text-(--muted)">
          لینک کد منبع
        </label>

        <TextInput
          name="sourceLink"
          id="sourceLink"
          defaultValue={sourceLink}
          onChange={(e) => setSourceLink(e.target.value)}
        />
      </div>

      <div className="flex w-full flex-col gap-2 md:col-span-2">
        <label htmlFor="address" className="text-[14px] text-(--muted)">
          آدرس سایت (در صورت آنلاین بودن)
        </label>

        <TextInput
          name="address"
          id="address"
          defaultValue={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>

      <MultiSelect selected={abilities} setSelected={setAbilities} />

      <div className="flex w-full flex-col gap-2 md:col-span-2">
        <label htmlFor="explain" className="text-[14px] text-(--muted)">
          توضیحات
        </label>

        <textarea
          rows={5}
          name="explain"
          id="explain"
          value={explain}
          onChange={(e) => setExplain(e.target.value)}
          className="rounded-lg border border-(--border) bg-(--surface) px-3 py-1 outline-0 focus:bg-(--surface-hover)"
        />
      </div>

      <MainImageInput image={thumbnail} setImage={setThumbnail} />

      <GalleryImageInput images={images} setImages={setImages} />

      <div className="grid w-full grid-cols-1 gap-2 md:col-span-2 md:grid-cols-2">
        <Button
          theme="primary"
          type="submit"
          disabled={loading}
          className={edit ? "" : "md:col-span-2"}
        >
          {loading
            ? "در حال ارسال..."
            : edit
              ? "اعمال تغییرات"
              : "ایجاد"}
        </Button>

        {edit && (
          <Button
            theme="normal"
            type="button"
            onClick={handleDelete}
            className="border border-red-600 bg-red-500/50 hover:bg-red-500/75"
          >
            حذف پروژه
          </Button>
        )}
      </div>
    </form>
  );
}