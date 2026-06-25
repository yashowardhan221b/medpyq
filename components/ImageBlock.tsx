interface Props {
  has_image?: boolean;
  image_status?: string;
  image_url?: string;
  image_credit?: string;
  image_alt?: string;
}

export default function ImageBlock({
  has_image,
  image_status,
  image_url,
  image_credit,
  image_alt,
}: Props) {
  if (!has_image || image_status === "not_required") return null;

  if (image_status === "replaced" && image_url) {
    return (
      <div className="mb-4">
        <div className="rounded-lg overflow-hidden bg-black border border-[#1E1E1E]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image_url}
            alt={image_alt ?? "Question image"}
            className="w-full max-h-64 object-contain"
          />
        </div>
        {image_credit && (
          <p className="text-[10px] text-[#555555] mt-1">{image_credit}</p>
        )}
      </div>
    );
  }

  // Pending — show placeholder, question remains fully usable
  return (
    <div className="mb-4 rounded-lg border border-dashed border-[#1E1E1E] bg-[#111111] p-4 text-center">
      <p className="text-sm text-[#555555]">📷 Image being sourced</p>
      {image_alt && (
        <p className="text-[10px] text-[#555555] mt-1 italic">{image_alt}</p>
      )}
    </div>
  );
}
