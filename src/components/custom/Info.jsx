import { Skeleton } from "../ui/skeleton";

export default function Info({ title, value }) {
    return (
        <div className="flex flex-col">
            {!title 
                ? <Skeleton className={"h-4 w-[50px]"} />
                : <p className="text-sm text-gray-400">{title}</p>
            }

            {!value
                ? <Skeleton className={"h-4 w-[80px]"} />
                : (
                    typeof value === 'string' && value.startsWith('http') ? (
                        <img 
                            src={value} 
                            alt={title || "Image"} 
                            className="w-20 h-20 object-cover rounded cursor-pointer"
                            onClick={() => window.open(value, '_blank')}
                        />
                    ) : (
                        <span className="text-md font-semibold">{value || "-"}</span>
                    )
                )
            }
        </div>
    )
}